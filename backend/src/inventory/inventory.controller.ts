import { Controller, Get, Post, Delete, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get user inventory' })
  @ApiResponse({ status: 200, description: 'Inventory retrieved' })
  async getUserInventory(@Request() req) {
    return this.inventoryService.getUserInventory(req.user.id);
  }

  @Get('equipped')
  @ApiOperation({ summary: 'Get equipped items' })
  @ApiResponse({ status: 200, description: 'Equipped items retrieved' })
  async getEquippedItems(@Request() req) {
    return this.inventoryService.getEquippedItems(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Add item to inventory' })
  @ApiResponse({ status: 201, description: 'Item added' })
  async addItemToInventory(@Request() req, @Body() itemData: any) {
    return this.inventoryService.addItemToInventory(req.user.id, itemData);
  }

  @Put(':id/equip')
  @ApiOperation({ summary: 'Equip item' })
  @ApiResponse({ status: 200, description: 'Item equipped' })
  async equipItem(@Request() req, @Param('id') id: string) {
    return this.inventoryService.equipItem(req.user.id, id);
  }

  @Put(':id/unequip')
  @ApiOperation({ summary: 'Unequip item' })
  @ApiResponse({ status: 200, description: 'Item unequipped' })
  async unequipItem(@Request() req, @Param('id') id: string) {
    return this.inventoryService.unequipItem(req.user.id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete item' })
  @ApiResponse({ status: 200, description: 'Item deleted' })
  async deleteItem(@Request() req, @Param('id') id: string) {
    return this.inventoryService.deleteItem(req.user.id, id);
  }
}
