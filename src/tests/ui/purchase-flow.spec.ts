import { creds } from '@/configs/creds';
import { buildCheckoutInfo, product } from '@/data/checkout';
import { expect, test } from '@/fixtures/test.fixtures';

test.describe('Swag Labs purchase journey', () => {
  test(
    'standard user can buy a product end to end',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, productsPage, cartPage, checkoutPage }) => {
      await test.step('Navigate to the login page', async () => {
        await loginPage.goto();
        await expect(loginPage.loginButton).toBeVisible();
      });

      await test.step('Log in with standard user credentials', async () => {
        await loginPage.login(creds.standardUser);
      });

      await test.step('Verify the products page loads', async () => {
        await expect(page).toHaveURL('/inventory.html');
        await expect(productsPage.title).toHaveText('Products');
        await expect(productsPage.inventoryList).toBeVisible();
      });

      await test.step(`Add "${product.name}" to the cart`, async () => {
        await productsPage.addToCart(product.name);
        await expect(productsPage.cartBadge).toHaveText('1');
      });

      await test.step('Open the cart and verify the correct item is listed', async () => {
        await productsPage.openCart();
        await expect(cartPage.title).toHaveText('Your Cart');
        await expect(cartPage.cartItems).toHaveCount(1);
        await expect(cartPage.itemNames).toHaveText(product.name);
        await expect(cartPage.itemPrices).toHaveText(product.price);
      });

      await test.step('Proceed to checkout and fill in the required details', async () => {
        await cartPage.proceedToCheckout();
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
        await checkoutPage.fillInformation(buildCheckoutInfo());
      });

      await test.step('Review the order summary and complete the purchase', async () => {
        await expect(checkoutPage.title).toHaveText('Checkout: Overview');
        await expect(checkoutPage.overviewItemNames).toHaveText(product.name);
        await expect(checkoutPage.subtotalLabel).toContainText(product.price);
        await checkoutPage.finish();
      });

      await test.step('Validate the order confirmation message appears', async () => {
        await expect(checkoutPage.title).toHaveText('Checkout: Complete!');
        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
        await expect(checkoutPage.completeText).toContainText('Your order has been dispatched');
      });
    },
  );
});
