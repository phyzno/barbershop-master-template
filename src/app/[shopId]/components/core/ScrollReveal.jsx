"use client";

import React, { useEffect, useRef, useState } from "react";

export default function ScrollReveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // এলিমেন্ট ভিউপোর্টে ঢুকলে দৃশ্যমান হবে
          setIsVisible(true);
        } else {
          // ভিউপোর্ট থেকে বের হয়ে গেলে চেক করবে কোন দিক দিয়ে বের হচ্ছে
          // boundingClientRect.top > 0 মানে হলো এলিমেন্টটি স্ক্রিনের নিচে দিয়ে বের হচ্ছে
          if (entry.boundingClientRect.top > 0) {
            setIsVisible(false); // নিচে দিয়ে বের হলে হাইড (রিসেট) হবে, যাতে আবার স্ক্রল করলে অ্যানিমেশন হয়
          }
          // যদি ওপর দিয়ে বের হয় (boundingClientRect.top < 0), তবে দৃশ্যমানই থাকবে (হাইড হবে না)
        }
      },
      {
        root: null,
        rootMargin: "0px",
        threshold: 0.1, // ১০% দেখা গেলেই ট্রিগার হবে
      }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-element ${isVisible ? "reveal-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}