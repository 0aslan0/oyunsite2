import { Controller, Get, Post, Delete, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FriendsService } from './friends.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('friends')
@Controller('friends')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FriendsController {
  constructor(private friendsService: FriendsService) {}

  @Post('request/:receiverId')
  @ApiOperation({ summary: 'Send a friend request' })
  @ApiResponse({ status: 201, description: 'Friend request sent' })
  async sendFriendRequest(@Request() req, @Param('receiverId') receiverId: string) {
    return this.friendsService.sendFriendRequest(req.user.id, receiverId);
  }

  @Post('request/:requestId/accept')
  @ApiOperation({ summary: 'Accept a friend request' })
  @ApiResponse({ status: 200, description: 'Friend request accepted' })
  async acceptFriendRequest(@Request() req, @Param('requestId') requestId: string) {
    return this.friendsService.acceptFriendRequest(requestId, req.user.id);
  }

  @Post('request/:requestId/reject')
  @ApiOperation({ summary: 'Reject a friend request' })
  @ApiResponse({ status: 200, description: 'Friend request rejected' })
  async rejectFriendRequest(@Request() req, @Param('requestId') requestId: string) {
    return this.friendsService.rejectFriendRequest(requestId, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get user friends' })
  @ApiResponse({ status: 200, description: 'Friends retrieved' })
  async getFriends(@Request() req) {
    return this.friendsService.getFriends(req.user.id);
  }

  @Get('requests')
  @ApiOperation({ summary: 'Get friend requests' })
  @ApiResponse({ status: 200, description: 'Friend requests retrieved' })
  async getFriendRequests(@Request() req) {
    return this.friendsService.getFriendRequests(req.user.id);
  }

  @Delete(':friendId')
  @ApiOperation({ summary: 'Remove a friend' })
  @ApiResponse({ status: 200, description: 'Friend removed' })
  async removeFriend(@Request() req, @Param('friendId') friendId: string) {
    return this.friendsService.removeFriend(req.user.id, friendId);
  }

  @Put(':friendId/favorite')
  @ApiOperation({ summary: 'Set friend as favorite' })
  @ApiResponse({ status: 200, description: 'Favorite status updated' })
  async setFavoriteFriend(
    @Request() req,
    @Param('friendId') friendId: string,
    @Body('isFavorite') isFavorite: boolean
  ) {
    return this.friendsService.setFavoriteFriend(req.user.id, friendId, isFavorite);
  }

  @Get('online')
  @ApiOperation({ summary: 'Get online friends' })
  @ApiResponse({ status: 200, description: 'Online friends retrieved' })
  async getOnlineFriends(@Request() req) {
    return this.friendsService.getOnlineFriends(req.user.id);
  }
}
