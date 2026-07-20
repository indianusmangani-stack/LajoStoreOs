/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, DemoUser } from "../types/store";

/**
 * Calculates the final price of a product for a specific user based on account type,
 * pricing list type, custom business pricing, and contract agreements.
 */
export function getProductPriceForUser(
  product: Product,
  user: DemoUser | null | undefined
): {
  price: number;
  type: "Retail (B2C)" | "Wholesale (B2B)" | "Custom Business" | "Future Contract";
  savings: number;
} {
  const basePrice = product.salePrice || product.price;

  // If no user is logged in, default to standard Retail price (B2C)
  if (!user) {
    return {
      price: basePrice,
      type: "Retail (B2C)",
      savings: 0,
    };
  }

  // Handle B2C (Individual) Account
  if (user.accountType === "B2C") {
    return {
      price: basePrice,
      type: "Retail (B2C)",
      savings: product.salePrice ? product.price - product.salePrice : 0,
    };
  }

  // Handle B2B (Business) Account
  const priceListType = user.priceListType || "Wholesale";

  // 1. Future Contract Pricing
  if (priceListType === "Contract") {
    // Check if there is an explicit contract price
    const contractPrice = product.contractPricing?.[user.id]?.price;
    if (contractPrice !== undefined) {
      return {
        price: contractPrice,
        type: "Future Contract",
        savings: product.price - contractPrice,
      };
    }
    // Fallback: 35% discount for contract agreements
    const defaultContract = Math.floor(product.price * 0.65);
    return {
      price: defaultContract,
      type: "Future Contract",
      savings: product.price - defaultContract,
    };
  }

  // 2. Custom Business Pricing
  if (priceListType === "Custom") {
    // Check if there is an explicit custom business price
    const customPrice = product.customBusinessPricing?.[user.id];
    if (customPrice !== undefined) {
      return {
        price: customPrice,
        type: "Custom Business",
        savings: product.price - customPrice,
      };
    }
    // Fallback: 30% discount for special customer price list
    const defaultCustom = Math.floor(product.price * 0.7);
    return {
      price: defaultCustom,
      type: "Custom Business",
      savings: product.price - defaultCustom,
    };
  }

  // 3. Wholesale Pricing (Default for B2B)
  if (priceListType === "Wholesale" || user.accountType === "B2B") {
    if (product.wholesalePrice !== undefined) {
      return {
        price: product.wholesalePrice,
        type: "Wholesale (B2B)",
        savings: product.price - product.wholesalePrice,
      };
    }
    // Fallback: 25% wholesale discount
    const defaultWholesale = Math.floor(product.price * 0.75);
    return {
      price: defaultWholesale,
      type: "Wholesale (B2B)",
      savings: product.price - defaultWholesale,
    };
  }

  // Fallback to standard Retail
  return {
    price: basePrice,
    type: "Retail (B2C)",
    savings: product.salePrice ? product.price - product.salePrice : 0,
  };
}
