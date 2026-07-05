import type { Locator, Page } from '@playwright/test';

export class ProductsPage {
  readonly title: Locator;
  readonly inventoryList: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.inventoryList = page.getByTestId('inventory-list');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  addToCartButton(productName: string): Locator {
    return this.page.getByTestId(`add-to-cart-${productName.toLowerCase().replaceAll(' ', '-')}`);
  }

  async addToCart(productName: string): Promise<void> {
    await this.addToCartButton(productName).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
