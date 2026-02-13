"use client";

import { useMemo, useState } from "react";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import { useCart } from "@/hooks/use-cart";
import { confirmMockPayment, placeOrder, type OrderData } from "@/lib/api";
import { getDeliveryEstimate } from "@/lib/catalog";
import Link from "next/link";
import NextImage from "next/image";
import { CheckCircle2, ChevronRight, Lock, Smartphone, Truck } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";

type CheckoutStep = 1 | 2 | 3 | 4 | 5;

const STEP_LABELS: Array<{ id: CheckoutStep; title: string }> = [
  { id: 1, title: "OTP" },
  { id: 2, title: "Address" },
  { id: 3, title: "Review" },
  { id: 4, title: "Payment" },
  { id: 5, title: "Success" },
];

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const [step, setStep] = useState<CheckoutStep>(1);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [orderId, setOrderId] = useState<string>("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [address, setAddress] = useState({
    name: "",
    email: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });

  const shippingEstimate = useMemo(
    () => getDeliveryEstimate(address.pincode, totalPrice),
    [address.pincode, totalPrice],
  );
  const shippingFee = shippingEstimate.available ? shippingEstimate.shippingCharge : 150;
  const grandTotal = totalPrice + shippingFee;

  const placeOrderOnServer = async () => {
    const orderData: OrderData = {
      customer_details: {
        name: address.name,
        email: address.email,
        phone,
      },
      shipping_address: `${address.line1}, ${address.city}, ${address.state} - ${address.pincode}`,
      items: cart.map((item) => ({
        product_id: item.productId || item.id,
        name: item.name,
        color: item.color || "Default",
        quantity: item.quantity,
        price: item.price,
      })),
      total_amount: grandTotal,
      payment_method: paymentMethod.toUpperCase(),
    };

    try {
      const response = await placeOrder(orderData);
      if (response.success && response.orderId && response.paymentSession?.paymentId) {
        return {
          orderId: response.orderId,
          orderNumber: response.orderNumber,
          paymentId: response.paymentSession.paymentId,
        };
      }
    } catch (error) {
      console.error("Checkout API error:", error);
    }

    return null;
  };

  const sendOtp = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number.");
      return;
    }
    setOtpSent(true);
    toast.success("OTP sent. Use 123456 for this demo flow.");
  };

  const verifyOtp = () => {
    if (otp !== "123456") {
      toast.error("Invalid OTP. Use 123456.");
      return;
    }
    toast.success("Mobile number verified.");
    setStep(2);
  };

  const continueToReview = () => {
    if (!address.name || !address.email || !address.line1 || !address.city || !address.state || !address.pincode) {
      toast.error("Please complete all address fields.");
      return;
    }
    if (!shippingEstimate.available) {
      toast.error("Enter a valid pincode to continue.");
      return;
    }
    setStep(3);
  };

  const confirmOrder = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty.");
      return;
    }

    setLoading(true);
    const checkout = await placeOrderOnServer();
    if (!checkout) {
      setLoading(false);
      toast.error("Unable to place order right now. Please try again.");
      return;
    }

    try {
      const paymentResult = await confirmMockPayment({
        paymentId: checkout.paymentId,
        orderId: checkout.orderId,
        method: paymentMethod,
      });

      if (!paymentResult.success) {
        setLoading(false);
        toast.error(paymentResult.message || "Payment failed. Please retry.");
        return;
      }

      setOrderId(checkout.orderNumber || checkout.orderId);
      setLoading(false);
      clearCart();
      setStep(5);
      toast.success("Order placed successfully.");
    } catch (error) {
      console.error("Payment confirm error:", error);
      setLoading(false);
      toast.error("Payment confirmation failed. Please retry.");
    }
  };

  if (cart.length === 0 && step !== 5) {
    return (
      <main className="min-h-screen bg-ivory">
        <Header />
        <div className="container mx-auto px-6 py-28 text-center">
          <h1 className="mb-4 text-3xl font-display text-maroon">Your cart is empty</h1>
          <p className="mb-8 text-charcoal/60">Add products to continue checkout.</p>
          <Link href="/shop" className="rounded-full bg-maroon px-8 py-3 text-sm font-bold uppercase tracking-[0.2em] text-white">
            Go to Shop
          </Link>
        </div>
        <Footer />
        <WhatsAppButton />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ivory">
      <Header />

      <div className="container mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16">
        <div className="mb-10 flex flex-wrap items-center gap-4">
          {STEP_LABELS.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div
                className={`inline-flex size-7 items-center justify-center rounded-full text-[11px] font-bold ${
                  step >= item.id ? "bg-maroon text-white" : "bg-charcoal/10 text-charcoal/40"
                }`}
              >
                {item.id}
              </div>
              <span className={`text-[11px] font-bold uppercase tracking-[0.2em] ${step >= item.id ? "text-maroon" : "text-charcoal/40"}`}>
                {item.title}
              </span>
              {item.id < 5 && <ChevronRight size={14} className="text-charcoal/25" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_0.9fr]">
          <section className="rounded-3xl border border-border/60 bg-white p-6 md:p-8">
            {step === 1 && (
              <div className="space-y-6">
                <h1 className="text-3xl font-display text-maroon">Mobile OTP Verification</h1>
                <p className="text-[14px] text-charcoal/65">Verify your number to continue checkout.</p>

                <div className="space-y-3">
                  <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">
                    Mobile Number
                  </label>
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="10-digit number"
                    className="h-12 w-full rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                </div>

                {otpSent && (
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">Enter OTP</label>
                    <input
                      value={otp}
                      onChange={(event) => setOtp(event.target.value)}
                      placeholder="6-digit OTP"
                      className="h-12 w-full rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={sendOtp}
                    className="inline-flex items-center gap-2 rounded-full border border-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-maroon hover:bg-maroon hover:text-white"
                  >
                    <Smartphone size={16} />
                    Send OTP
                  </button>
                  <button
                    type="button"
                    onClick={verifyOtp}
                    disabled={!otpSent}
                    className="rounded-full bg-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:bg-charcoal/40"
                  >
                    Verify & Continue
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-3xl font-display text-maroon">Shipping Address</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input
                    value={address.name}
                    onChange={(event) => setAddress((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="Full Name"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                  <input
                    value={address.email}
                    onChange={(event) => setAddress((prev) => ({ ...prev, email: event.target.value }))}
                    placeholder="Email Address"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                  <input
                    value={address.city}
                    onChange={(event) => setAddress((prev) => ({ ...prev, city: event.target.value }))}
                    placeholder="City"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                  <input
                    value={address.state}
                    onChange={(event) => setAddress((prev) => ({ ...prev, state: event.target.value }))}
                    placeholder="State"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                  <input
                    value={address.pincode}
                    onChange={(event) => setAddress((prev) => ({ ...prev, pincode: event.target.value }))}
                    placeholder="Pincode"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                  <input
                    value={address.line1}
                    onChange={(event) => setAddress((prev) => ({ ...prev, line1: event.target.value }))}
                    placeholder="Address Line"
                    className="h-12 rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
                  />
                </div>
                <button
                  type="button"
                  onClick={continueToReview}
                  className="rounded-full bg-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white"
                >
                  Continue to Review
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-3xl font-display text-maroon">Review Order</h2>
                <div className="rounded-2xl border border-border/60 bg-ivory p-4 text-[14px] text-charcoal/75">
                  <p>
                    <strong>Customer:</strong> {address.name} ({phone})
                  </p>
                  <p className="mt-2">
                    <strong>Address:</strong> {address.line1}, {address.city}, {address.state} - {address.pincode}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-2">
                    <Truck size={15} className="text-maroon" />
                    {shippingEstimate.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="rounded-full bg-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-3xl font-display text-maroon">Payment (Placeholder)</h2>
                <p className="text-[14px] text-charcoal/65">
                  Payment gateway is intentionally not integrated in this phase. Choose a placeholder method and complete order.
                </p>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[14px] text-charcoal/75">
                    <input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                    Cash on Delivery
                  </label>
                  <label className="flex items-center gap-2 text-[14px] text-charcoal/75">
                    <input type="radio" checked={paymentMethod === "upi"} onChange={() => setPaymentMethod("upi")} />
                    UPI (Placeholder)
                  </label>
                </div>
                <button
                  type="button"
                  onClick={confirmOrder}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:bg-charcoal/40"
                >
                  <Lock size={15} />
                  {loading ? "Placing Order..." : "Place Order"}
                </button>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-5 text-center">
                <CheckCircle2 size={64} className="mx-auto text-green-600" />
                <h2 className="text-3xl font-display text-maroon">Order Confirmed</h2>
                <p className="text-[14px] text-charcoal/65">Your order has been placed successfully.</p>
                <p className="mx-auto inline-flex rounded-full bg-ivory px-5 py-2 text-sm font-mono text-maroon">
                  Order ID: {orderId}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    href={`/tracking?order=${encodeURIComponent(orderId)}`}
                    className="rounded-full bg-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white"
                  >
                    Track Order
                  </Link>
                  <Link
                    href="/shop"
                    className="rounded-full border border-maroon px-6 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-maroon"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            )}
          </section>

          <aside className="h-fit rounded-3xl border border-border/60 bg-white p-6">
            <h3 className="mb-5 text-xl font-display text-maroon">Order Summary</h3>
            <div className="max-h-[320px] space-y-4 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative h-14 w-12 overflow-hidden rounded-md bg-muted">
                    <NextImage src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-charcoal">{item.name}</p>
                    <p className="text-[12px] text-charcoal/50">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-[13px] font-semibold text-charcoal/80">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-4 text-[14px]">
              <div className="flex justify-between text-charcoal/65">
                <span>Subtotal</span>
                <span>₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-charcoal/65">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "Free" : `₹${shippingFee.toLocaleString("en-IN")}`}</span>
              </div>
              <div className="flex justify-between text-lg text-maroon">
                <span>Total</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
    </main>
  );
}
