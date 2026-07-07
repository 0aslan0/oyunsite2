import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getUserInventory(userId: string) {
    return this.prisma.inventoryItem.findMany({
      where: { userId },
      orderBy: { obtainedAt: 'desc' }
    });
  }

  async addItemToInventory(userId: string, itemData: {
    type: string;
    name: string;
    description: string;
    image: string;
    rarity: string;
  }) {
    const item = await this.prisma.inventoryItem.create({
      data: {
        userId,
        ...itemData
      }
    });

    return item;
  }

  async equipItem(userId: string, itemId: string) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id: itemId }
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    if (item.userId !== userId) {
      throw new Error('Item does not belong to user');
    }

    // Unequip other items of same type
    await this.prisma.inventoryItem.updateMany({
      where: {
        userId,
        type: item.type,
        isEquipped: true
      },
      data: { isEquipped: false }
    });

    // Equip selected item
    await this.prisma.inventoryItem.update({
      where: { id: itemId },
      data: { isEquipped: true }
    });

    return { message: 'Item equipped' };
  }

  async unequipItem(userId: string, itemId: string) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id: itemId }
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    if (item.userId !== userId) {
      throw new Error('Item does not belong to user');
    }

    await this.prisma.inventoryItem.update({
      where: { id: itemId },
      data: { isEquipped: false }
    });

    return { message: 'Item unequipped' };
  }

  async deleteItem(userId: string, itemId: string) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id: itemId }
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    if (item.userId !== userId) {
      throw new Error('Item does not belong to user');
    }

    await this.prisma.inventoryItem.delete({
      where: { id: itemId }
    });

    return { message: 'Item deleted' };
  }

  async getEquippedItems(userId: string) {
    return this.prisma.inventoryItem.findMany({
      where: {
        userId,
        isEquipped: true
      }
    });
  }
}
