"use client";

import { useMemo, useState } from "react";
import { Heart, MessageCircle, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getDeliveryEstimate, type CatalogVariant } from "@/lib/catalog";
import { WHATSAPP_URL } from "@/lib/store-config";

interface ProductActionsProps {
  product: {
    id: string;
    name: string;
    price: number;
    slug: string;
    images: string[];
    stock: number;
    variants: CatalogVariant[];
  };
}

export default function ProductActions({ product }: ProductActionsProps) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const [selectedVariant, setSelectedVariant] = useState<CatalogVariant | null>(product.variants[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryChecked, setDeliveryChecked] = useState(false);

  const availableStock = selectedVariant ? selectedVariant.stock_quantity : product.stock;
  const isOutOfStock = availableStock <= 0;
  const estimate = useMemo(
    () => getDeliveryEstimate(pincode, product.price * quantity),
    [pincode, product.price, quantity],
  );

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("This product is currently out of stock.");
      return;
    }

    const quantityToAdd = Math.min(quantity, availableStock);
    addToCart({
      id: selectedVariant ? `${product.id}-${selectedVariant.id}` : product.id,
      productId: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
      image: selectedVariant?.images[0] || product.images[0] || "/images/categories/silk-sarees.jpg",
      quantity: quantityToAdd,
      color: selectedVariant?.color_name || "Default",
    });
    toast.success(`${product.name} added to bag.`);
  };

  const toggleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.info("Removed from wishlist.");
      return;
    }

    addToWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
      image: product.images[0] || "/images/categories/silk-sarees.jpg",
    });
    toast.success("Added to wishlist.");
  };

  return (
    <div className="space-y-8">
      {product.variants.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-[12px] font-bold uppercase tracking-[0.2em] text-charcoal/60">
            Color: <span className="text-maroon">{selectedVariant?.color_name || "Default"}</span>
          </h4>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                  setSelectedVariant(variant);
                  setQuantity(1);
                }}
                disabled={variant.stock_quantity <= 0}
                className={cn(
                  "relative size-10 rounded-full border-2 transition-all",
                  selectedVariant?.id === variant.id ? "border-maroon ring-2 ring-maroon/20" : "border-border",
                  variant.stock_quantity <= 0 && "cursor-not-allowed opacity-40",
                )}
                title={`${variant.color_name}${variant.stock_quantity <= 0 ? " (Out of stock)" : ""}`}
              >
                <span className="absolute inset-1 rounded-full" style={{ backgroundColor: variant.color_hex }} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border/60 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-charcoal/50">Quantity</p>
          <p className={cn("text-[13px] font-semibold", isOutOfStock ? "text-red-600" : "text-green-700")}>
            {isOutOfStock ? "Out of stock" : `${availableStock} in stock`}
          </p>
        </div>

        <div className="inline-flex items-center rounded-full border border-border/60">
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
            className="p-3 text-charcoal hover:text-maroon"
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <span className="min-w-12 text-center text-[15px] font-semibold text-charcoal">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.min(availableStock || 1, prev + 1))}
            className="p-3 text-charcoal hover:text-maroon"
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={cn(
              "flex-1 rounded-full py-4 text-[12px] font-bold uppercase tracking-[0.2em] transition-colors",
              isOutOfStock ? "cursor-not-allowed bg-gray-300 text-gray-500" : "bg-maroon text-white hover:bg-gold",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag size={18} />
              Add to Cart
            </span>
          </button>
          <button
            type="button"
            onClick={toggleWishlist}
            className={cn(
              "inline-flex size-12 items-center justify-center rounded-full border transition-colors",
              isInWishlist(product.id)
                ? "border-maroon bg-maroon text-white"
                : "border-maroon text-maroon hover:bg-maroon hover:text-white",
            )}
          >
            <Heart size={18} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
          </button>
        </div>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-maroon/25 py-4 text-[12px] font-bold uppercase tracking-[0.2em] text-maroon transition-colors hover:bg-maroon hover:text-white"
        >
          <MessageCircle size={18} />
          WhatsApp Assistance
        </a>
      </div>

      <div className="space-y-4 rounded-2xl border border-border/60 bg-white p-5">
        <h4 className="text-[12px] font-bold uppercase tracking-[0.2em] text-charcoal/60">Delivery Check</h4>
        <div className="flex gap-3">
          <input
            value={pincode}
            onChange={(event) => {
              setPincode(event.target.value);
              setDeliveryChecked(false);
            }}
            placeholder="Enter 6-digit pincode"
            className="h-11 flex-1 rounded-full border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
          />
          <button
            type="button"
            onClick={() => setDeliveryChecked(true)}
            className="rounded-full bg-charcoal px-5 text-[11px] font-bold uppercase tracking-[0.17em] text-white hover:bg-maroon"
          >
            Check
          </button>
        </div>

        {deliveryChecked && (
          <div className="rounded-xl bg-ivory px-4 py-3 text-[13px] text-charcoal/80">
            <p className="inline-flex items-center gap-2 font-medium">
              <Truck size={15} className="text-maroon" />
              {estimate.message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
