import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomBytes, createHash } from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';

@Injectable()
export class AuthService {
  private readonly transporter: nodemailer.Transporter;

  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD')
      }
    });
  }

  async register(registerDto: RegisterDto) {
    const { email, username, password } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('Email already registered');
      }
      if (existingUser.username === username) {
        throw new ConflictException('Username already taken');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = randomBytes(32).toString('hex');

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        isVerified: false, // Require email verification
        verificationToken,
        country: 'US',
        currency: 'USD'
      }
    });

    // Send verification email (optional - will fail silently if SMTP not configured)
    try {
      const verifyUrl = `${this.configService.get<string>('FRONTEND_URL')}/verify-email?token=${verificationToken}`;
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM'),
        to: email,
        subject: 'Verify your PriceGuess account',
        html: `
          <h1>Welcome to PriceGuess!</h1>
          <p>Please verify your email address by clicking the link below:</p>
          <a href="${verifyUrl}">Verify Email</a>
          <p>This link will expire in 24 hours.</p>
        `
      });
    } catch (error) {
      console.warn('Failed to send verification email:', error);
    }

    // Create user stats
    await this.prisma.userStats.create({
      data: {
        userId: user.id,
        elo: 1000,
        rank: 'BRONZE',
        countryStats: '{}',
        categoryStats: '{}'
      }
    });

    return {
      message: 'Registration successful. Please check your email to verify your account.',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        isVerified: user.isVerified
      }
    };
  }

  async guest() {
    // Generate a random guest username
    const guestId = randomBytes(4).toString('hex');
    const username = `Guest_${guestId}`;
    const email = `guest_${guestId}@priceguess.temp`;

    // Create guest user
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: '', // No password for guest accounts
        isVerified: true,
        isGuest: true,
        country: 'US',
        currency: 'USD'
      }
    });

    // Create user stats
    await this.prisma.userStats.create({
      data: {
        userId: user.id,
        elo: 1000,
        rank: 'BRONZE',
        countryStats: '{}',
        categoryStats: '{}'
      }
    });

    // Generate tokens
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      username: user.username,
      isGuest: true
    });

    const refreshToken = this.jwtService.sign(
      {
        sub: user.id,
        isGuest: true
      },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d'
      }
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        isVerified: user.isVerified,
        isGuest: user.isGuest,
        isAdmin: user.isAdmin,
        isPremium: user.isPremium
      },
      accessToken,
      refreshToken
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        statistics: true
      }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('Please login with your OAuth provider');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check email verification
    if (!user.isVerified) {
      throw new UnauthorizedException('Please verify your email before logging in');
    }

    if (user.isBanned) {
      throw new UnauthorizedException(`Account banned: ${user.banReason}`);
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        loginCount: { increment: 1 }
      }
    });

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Hash refresh token before storing
    const hashedRefreshToken = createHash('sha256').update(tokens.refreshToken).digest('hex');

    // Save refresh token
    await this.prisma.refreshToken.create({
      data: {
        token: hashedRefreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    return {
      user: this.usersService.sanitizeUser(user),
      ...tokens
    };
  }

  async refreshToken(refreshToken: string) {
    // Hash the refresh token to compare with stored hash
    const hashedRefreshToken = createHash('sha256').update(refreshToken).digest('hex');

    const token = await this.prisma.refreshToken.findUnique({
      where: { token: hashedRefreshToken },
      include: { user: true }
    });

    if (!token || token.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (token.user.isBanned) {
      throw new UnauthorizedException('Account banned');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(token.user);

    // Delete old refresh token
    await this.prisma.refreshToken.delete({
      where: { id: token.id }
    });

    // Hash new refresh token before storing
    const newHashedRefreshToken = createHash('sha256').update(tokens.refreshToken).digest('hex');

    // Save new refresh token
    await this.prisma.refreshToken.create({
      data: {
        token: newHashedRefreshToken,
        userId: token.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return tokens;
  }

  async logout(refreshToken: string) {
    // Hash the refresh token to compare with stored hash
    const hashedRefreshToken = createHash('sha256').update(refreshToken).digest('hex');

    await this.prisma.refreshToken.deleteMany({
      where: { token: hashedRefreshToken }
    });

    return { message: 'Logged out successfully' };
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { token } = verifyEmailDto;

    const user = await this.prisma.user.findFirst({
      where: { verificationToken: token }
    });

    if (!user) {
      throw new BadRequestException('Invalid verification token');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null
      }
    });

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;

    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new BadRequestException('If the email exists, a reset link has been sent');
    }

    const resetToken = randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry
      }
    });

    // Send password reset email (optional - will fail silently if SMTP not configured)
    try {
      const resetUrl = `${this.configService.get<string>('FRONTEND_URL')}/reset-password?token=${resetToken}`;
      await this.transporter.sendMail({
        from: this.configService.get<string>('SMTP_FROM'),
        to: email,
        subject: 'Reset your PriceGuess password',
        html: `
          <h1>Password Reset Request</h1>
          <p>Click the link below to reset your password:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `
      });
    } catch (error) {
      console.warn('Failed to send password reset email:', error);
    }

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, password } = resetPasswordDto;

    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date()
        }
      }
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    return { message: 'Password reset successfully' };
  }

  async validateOAuthUser(profile: any, provider: string) {
    const { id, emails, displayName, photos } = profile;

    const email = emails?.[0]?.value;
    const avatar = photos?.[0]?.value;

    if (!email) {
      throw new BadRequestException('Email is required from OAuth provider');
    }

    // Check if social account exists
    let socialAccount = await this.prisma.socialAccount.findUnique({
      where: {
        provider_providerId: {
          provider,
          providerId: id
        }
      },
      include: { user: true }
    });

    if (socialAccount) {
      // Account exists, return existing user
      const user = socialAccount.user;
      const tokens = await this.generateTokens(user);

      return {
        user: this.usersService.sanitizeUser(user),
        ...tokens
      };
    }

    // Check if user with this email exists
    let user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Create new user
      const username = await this.generateUsername(displayName || email.split('@')[0]);
      
      user = await this.prisma.user.create({
        data: {
          email,
          username,
          avatar,
          isVerified: true,
          country: 'US',
          currency: 'USD'
        }
      });

      // Create user stats
      await this.prisma.userStats.create({
        data: {
          userId: user.id,
          elo: 1000,
          rank: 'BRONZE',
          countryStats: '{}',
          categoryStats: '{}'
        }
      });
    }

    // Create social account
    await this.prisma.socialAccount.create({
      data: {
        provider,
        providerId: id,
        userId: user.id
      }
    });

    const tokens = await this.generateTokens(user);

    return {
      user: this.usersService.sanitizeUser(user),
      ...tokens
    };
  }

  private async generateTokens(user: any) {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      username: user.username,
      isAdmin: user.isAdmin,
      isPremium: user.isPremium
    });

    const refreshToken = this.jwtService.sign(
      {
        sub: user.id
      },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d'
      }
    );

    return { accessToken, refreshToken };
  }

  private async generateUsername(base: string): Promise<string> {
    const sanitized = base.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    
    // Try with random suffix until we find a unique username
    for (let attempt = 0; attempt < 10; attempt++) {
      const random = Math.floor(Math.random() * 10000);
      const username = `${sanitized}${random}`;
      
      const existing = await this.prisma.user.findUnique({
        where: { username }
      });
      
      if (!existing) {
        return username;
      }
    }
    
    // Fallback to timestamp-based username
    return `${sanitized}${Date.now()}`;
  }
}
