import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FriendsService {
  constructor(private prisma: PrismaService) {}

  async sendFriendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    // Check if already friends
    const existingFriend = await this.prisma.friend.findFirst({
      where: {
        OR: [
          { userId: senderId, friendId: receiverId },
          { userId: receiverId, friendId: senderId }
        ]
      }
    });

    if (existingFriend) {
      throw new ConflictException('Already friends');
    }

    // Check if request already exists
    const existingRequest = await this.prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId }
        ]
      }
    });

    if (existingRequest) {
      throw new ConflictException('Friend request already sent');
    }

    const friendRequest = await this.prisma.friendRequest.create({
      data: {
        senderId,
        receiverId
      },
      include: {
        sender: true,
        receiver: true
      }
    });

    return friendRequest;
  }

  async acceptFriendRequest(requestId: string, userId: string) {
    const request = await this.prisma.friendRequest.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      throw new NotFoundException('Friend request not found');
    }

    if (request.receiverId !== userId) {
      throw new BadRequestException('You are not the receiver of this request');
    }

    if (request.status !== 'pending') {
      throw new BadRequestException('Request already processed');
    }

    // Create friendship
    await this.prisma.$transaction([
      this.prisma.friend.create({
        data: {
          userId: request.senderId,
          friendId: request.receiverId
        }
      }),
      this.prisma.friend.create({
        data: {
          userId: request.receiverId,
          friendId: request.senderId
        }
      }),
      this.prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: 'accepted' }
      })
    ]);

    return { message: 'Friend request accepted' };
  }

  async rejectFriendRequest(requestId: string, userId: string) {
    const request = await this.prisma.friendRequest.findUnique({
      where: { id: requestId }
    });

    if (!request) {
      throw new NotFoundException('Friend request not found');
    }

    if (request.receiverId !== userId) {
      throw new BadRequestException('You are not the receiver of this request');
    }

    await this.prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: 'rejected' }
    });

    return { message: 'Friend request rejected' };
  }

  async getFriends(userId: string) {
    const friends = await this.prisma.friend.findMany({
      where: { userId },
      include: {
        friend: {
          include: {
            statistics: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return friends.map(f => ({
      ...f.friend,
      isFavorite: f.isFavorite,
      addedAt: f.createdAt
    }));
  }

  async getFriendRequests(userId: string) {
    const requests = await this.prisma.friendRequest.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId }
        ]
      },
      include: {
        sender: true,
        receiver: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return requests;
  }

  async removeFriend(userId: string, friendId: string) {
    await this.prisma.$transaction([
      this.prisma.friend.deleteMany({
        where: {
          userId,
          friendId
        }
      }),
      this.prisma.friend.deleteMany({
        where: {
          userId: friendId,
          friendId: userId
        }
      })
    ]);

    return { message: 'Friend removed' };
  }

  async setFavoriteFriend(userId: string, friendId: string, isFavorite: boolean) {
    await this.prisma.friend.updateMany({
      where: {
        userId,
        friendId
      },
      data: { isFavorite }
    });

    return { message: 'Favorite status updated' };
  }

  async getOnlineFriends(userId: string) {
    // This would integrate with presence system
    const friends = await this.getFriends(userId);
    return friends.filter(f => f.lastLoginAt && 
      (Date.now() - f.lastLoginAt.getTime()) < 5 * 60 * 1000 // Last 5 minutes
    );
  }
}
