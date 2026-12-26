"use client";

import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UserContext } from "@/context/userContext";

const FAQS = [
  {
    label: "How to order",
    keywords: ["how to order", "place an order", "place order"],
    answer:
      "Add products to your cart, sign in, and complete checkout with your delivery address. Cash on Delivery is currently available.",
  },
  {
    label: "Payment",
    keywords: ["payment", "pay", "cash on delivery", "cod"],
    answer: "Cash on Delivery is currently available at checkout.",
  },
  {
    label: "Delivery",
    keywords: ["delivery", "shipping", "deliver"],
    answer:
      "Delivery options depend on your location. Please contact our team for delivery details.",
    link: "/contact",
  },
  {
    label: "Returns",
    keywords: ["return", "refund", "exchange"],
    answer:
      "Please contact our team for the current return and exchange policy.",
    link: "/contact",
  },
];

const getBackendUrl = () => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    throw new Error("The store assistant is not connected to the backend.");
  }
  return backendUrl;
};

const ChatbotWidget = () => {
  const { user, authLoading } = useContext(UserContext);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [searchMode, setSearchMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I can answer common questions, find products, or check your recent orders.",
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (message) => {
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-${Math.random()}`, ...message },
    ]);
  };

  const searchProducts = async (query) => {
    setIsLoading(true);
    try {
      const url = new URL(`${getBackendUrl()}/api/chatbot/products`);
      url.searchParams.set("q", query);
      const response = await fetch(url);
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Product search failed.");

      if (result.products.length === 0) {
        addMessage({
          role: "assistant",
          text: "I couldn't find matching products. Try another product name or SKU.",
        });
      } else {
        addMessage({
          role: "assistant",
          text: "Here are the matching products:",
          products: result.products,
        });
      }
    } catch (error) {
      addMessage({ role: "assistant", text: error.message });
    } finally {
      setIsLoading(false);
      setSearchMode(false);
    }
  };

  const loadOrders = async () => {
    if (!user) {
      addMessage({
        role: "assistant",
        text: "Sign in to securely view your recent orders.",
        link: "/register/sign-in",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `${getBackendUrl()}/api/chatbot/orders`,
        { credentials: "include" },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Order tracking failed.");

      addMessage(
        result.orders.length
          ? {
              role: "assistant",
              text: "Your recent orders:",
              orders: result.orders,
            }
          : {
              role: "assistant",
              text: "There are no orders on your account yet.",
            },
      );
    } catch (error) {
      addMessage({ role: "assistant", text: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    setInput("");
    addMessage({ role: "user", text });

    const normalized = text.toLowerCase();
    if (
      ["track my order", "track order", "order status", "my orders"].some(
        (phrase) => normalized.includes(phrase),
      )
    ) {
      await loadOrders();
      return;
    }

    const faq = FAQS.find((item) =>
      item.keywords.some((keyword) => normalized.includes(keyword)),
    );
    if (faq && !searchMode) {
      addMessage({
        role: "assistant",
        text: faq.answer,
        link: faq.link,
      });
      return;
    }

    await searchProducts(text);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] lg:right-7 lg:bottom-7">
      {isOpen && (
        <section
          aria-label="Store assistant"
          className="mb-3 flex h-[42rem] max-h-[85vh] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl sm:h-[44rem] sm:w-[30rem] lg:h-[52rem] lg:w-[38rem]"
        >
          <header className="flex items-center justify-between bg-black px-5 py-4 text-white lg:px-6 lg:py-5">
            <div>
              <p className="text-lg font-semibold lg:text-xl">Store assistant</p>
              <p className="text-xs text-neutral-300 lg:text-sm">Simple help, no AI fees</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md px-3 py-2 text-2xl leading-none hover:bg-neutral-700"
              aria-label="Close chat"
            >
              &times;
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-3 text-sm"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] rounded-lg px-3 py-2 ${
                  message.role === "user"
                    ? "ml-auto bg-black text-white"
                    : "bg-neutral-100 text-neutral-900"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.link && (
                  <Link
                    href={message.link}
                    className="mt-1 inline-block font-medium underline"
                  >
                    {message.link === "/contact" ? "Contact us" : "Sign in"}
                  </Link>
                )}
                {message.products?.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="mt-2 block rounded-md border border-neutral-200 bg-white p-2 text-neutral-900 hover:border-black"
                  >
                    <span className="block font-medium">{product.name}</span>
                    <span className="block">
                      AED {Number(product.price).toFixed(2)}
                    </span>
                    <span
                      className={
                        product.available ? "text-green-700" : "text-red-700"
                      }
                    >
                      {product.available ? "In stock" : "Out of stock"}
                    </span>
                  </Link>
                ))}
                {message.orders?.map((order) => (
                  <div
                    key={order.id}
                    className="mt-2 rounded-md border border-neutral-200 bg-white p-2 text-neutral-900"
                  >
                    <p className="font-medium">Order #{order.id}</p>
                    <p>Status: {order.status}</p>
                    <p>AED {Number(order.totalAmount).toFixed(2)}</p>
                    <p className="text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex flex-wrap gap-2 border-t border-neutral-200 px-3 py-2">
            {FAQS.map((faq) => (
              <button
                key={faq.label}
                type="button"
                onClick={() =>
                  addMessage({
                    role: "assistant",
                    text: faq.answer,
                    link: faq.link,
                  })
                }
                className="rounded-full border border-neutral-300 px-2 py-1 text-xs hover:border-black"
              >
                {faq.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSearchMode(true);
                addMessage({
                  role: "assistant",
                  text: "What product name or SKU should I search for?",
                });
              }}
              className="rounded-full border border-neutral-300 px-2 py-1 text-xs hover:border-black"
            >
              Find a product
            </button>
            <button
              type="button"
              disabled={authLoading || isLoading}
              onClick={loadOrders}
              className="rounded-full border border-neutral-300 px-2 py-1 text-xs hover:border-black disabled:opacity-50"
            >
              Track orders
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={80}
              placeholder={searchMode ? "Product name or SKU" : "Ask a question"}
              className="min-w-0 flex-1 rounded-md border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-black"
              aria-label="Message"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-md bg-black px-4 py-2.5 text-sm text-white disabled:opacity-50"
            >
              {isLoading ? "..." : "Send"}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="ml-auto flex h-16 items-center justify-center gap-2 rounded-full bg-black px-6 text-base font-semibold text-white shadow-xl ring-2 ring-white transition hover:bg-neutral-800 lg:h-20 lg:px-8 lg:text-xl"
        aria-label={isOpen ? "Close store assistant" : "Open store assistant"}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6 lg:h-8 lg:w-8"
        >
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
          <path d="M8 9h8M8 13h5" />
        </svg>
        <span>{isOpen ? "Close" : "Chat with us"}</span>
      </button>
    </div>
  );
};

export default ChatbotWidget;
