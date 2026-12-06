"use client";

import { useEffect, useMemo } from "react";
import Card from "../Card/Card";
import useAllProductStore from "../../util/zustandfetchAllproduct";
import { Autoplay, Navigation, Scrollbar } from "swiper/modules";
import "swiper/css/navigation";
import "./Mostlike.css";
import "swiper/css/scrollbar";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { MostlikeProductsSkeleton } from "../SkeleteLoading/SkeletonLoading";

export default function Mostlike() {
  const { products: all, fetchAllProducts, isLoading, error } = useAllProductStore();
  const products = useMemo(
    () => [...all].filter((p) => p.rating).sort((a, b) => b.rating - a.rating).slice(0, 10),
    [all]
  );

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  if (isLoading && !products.length) {
    return <MostlikeProductsSkeleton />;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-md my-4">
        Error loading products: {error}
      </div>
    );
  }

  return (
    <section className="mx-auto my-12 w-[92%] max-w-7xl">
      <p className="text-xs uppercase tracking-[0.3em] text-rose">Loved by our community</p>
      <h2 className="mb-6 mt-2 text-3xl font-semibold md:text-4xl">Best sellers</h2>

      {/* Mobile indicator for swipe */}
      <div className="flex justify-center md:hidden mb-3">
        <div className="text-xs text-gray-500 flex items-center">
          <span className="mr-1">←</span>
          Swipe to see more
          <span className="ml-1">→</span>
        </div>
      </div>

      <Swiper
        className="!pb-8"
        modules={[Autoplay, Navigation, Scrollbar]}
        spaceBetween={20}
        slidesPerView={1.2}
        breakpoints={{
          360: { slidesPerView: 1.3 },
          480: { slidesPerView: 1.8 },
          640: { slidesPerView: 2.4 },
          768: { slidesPerView: 3.2 },
          1024: { slidesPerView: 4 },
          1280: { slidesPerView: 5 },
        }}
        navigation={{
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        }}
        scrollbar={{ draggable: true }}
        autoplay={{
          delay: 2500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop
        centeredSlides={false}
      >
        {products.map((product) => (
          <SwiperSlide
            key={product.id}
            className="!h-auto !w-[260px] py-4 sm:!w-[280px]"
          >
            <Card product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
