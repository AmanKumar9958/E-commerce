import { useContext, useEffect, useRef, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import RelatedProducts from "../components/RelatedProducts";
import LazyImage from "../components/LazyImage";
import LoadingSpinner from "../components/LoadingSpinner";
import FadeIn from "../components/FadeIn";


const ImageZoomViewer = ({ images, index, onClose, onPrev, onNext, alt }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) onNext();
      if (e.key === "ArrowLeft" && images.length > 1) onPrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, onNext, onPrev, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-zoomFade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      <style>{`
        @keyframes zoomFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoomScaleIn { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: scale(1); } }
        .animate-zoomFade { animation: zoomFadeIn 0.2s ease-out; }
        .animate-zoomScale { animation: zoomScaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>

      {/* Close button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-5 right-5 sm:top-8 sm:right-8 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
        aria-label="Close image viewer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Prev / Next */}
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Previous image"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Next image"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      <div className="relative max-w-[92vw] max-h-[85vh] animate-zoomScale" onClick={(e) => e.stopPropagation()}>
        <img
          src={images[index]}
          alt={alt}
          className="max-w-[92vw] max-h-[85vh] w-auto h-auto object-contain rounded-lg shadow-2xl select-none"
          draggable={false}
        />
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-xs font-semibold tracking-widest uppercase">
          {index + 1} / {images.length}
        </div>
      )}
    </div>
  );
};



const ProductGallery = ({ gallery, image, setImage, productName }) => {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);

  const activeIndex = Math.max(gallery.indexOf(image), 0);
  const displaySrc = image || (gallery.length > 0 ? gallery[0] : assets.placeholder);

  const openZoom = useCallback(() => {
    setZoomIndex(activeIndex);
    setIsZoomOpen(true);
  }, [activeIndex]);

  const showPrev = useCallback(() => {
    setZoomIndex((i) => (i - 1 + gallery.length) % gallery.length);
  }, [gallery.length]);

  const showNext = useCallback(() => {
    setZoomIndex((i) => (i + 1) % gallery.length);
  }, [gallery.length]);

  return (
    <div className="lg:w-1/2 lg:self-start lg:sticky lg:top-8">
      <div className="flex flex-col-reverse sm:flex-row gap-4">
        {/* Thumbnails */}
        <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto sm:w-20 lg:w-24 flex-shrink-0 no-scrollbar pb-1 sm:pb-0 sm:max-h-[600px]">
          {gallery.map((item, index) => (
            <button
              key={index}
              onClick={() => setImage(item)}
              className={`relative w-16 sm:w-full aspect-[3/4] rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all duration-300 ${
                image === item
                  ? "border-brand-black shadow-md"
                  : "border-transparent opacity-80 hover:opacity-100 hover:border-neutral-200"
              }`}
            >
              <LazyImage
                src={item}
                className="w-full h-full object-cover"
                wrapperClassName="w-full h-full"
                skeletonClass="w-full h-full"
                alt={`${productName} thumbnail ${index + 1}`}
                width="200"
              />
            </button>
          ))}
        </div>

        
        <div className="flex-1 min-w-0">
          <div
            className="group relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 shadow-[0_10px_40px_-8px_rgba(0,0,0,0.12)] cursor-zoom-in"
            onClick={openZoom}
          >
            <LazyImage
              className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              wrapperClassName="w-full h-full"
              src={displaySrc}
              alt={productName}
              skeletonClass="w-full h-full"
              width="1000"
            />

            {/* Zoom affordance — visible on hover (desktop) */}
            <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-brand-black">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="11" y1="8" x2="11" y2="14" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {isZoomOpen && (
        <ImageZoomViewer
          images={gallery}
          index={zoomIndex}
          onClose={() => setIsZoomOpen(false)}
          onPrev={showPrev}
          onNext={showNext}
          alt={productName}
        />
      )}
    </div>
  );
};


/*  Product page */
const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const descriptionRef = useRef(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(null);

  useEffect(() => {
    const foundProduct = products.find((item) => item._id === productId);
    if (foundProduct) {
      setProductData(foundProduct);
      if (foundProduct.variants && foundProduct.variants.length > 0) {
        setSelectedVariantIndex(0);
        const firstVariant = foundProduct.variants[0];
        if (firstVariant.images && firstVariant.images.length > 0) {
          setImage(firstVariant.images[0]);
        } else {
          setImage(
            foundProduct.image && foundProduct.image.length > 0
              ? foundProduct.image[0]
              : "",
          );
        }
      } else {
        setSelectedVariantIndex(null);
        setImage(
          foundProduct.image && foundProduct.image.length > 0
            ? foundProduct.image[0]
            : "",
        );
      }
      setSize("");
    } else {
      setProductData(false);
    }
  }, [productId, products]);

  const getCurrentGallery = () => {
    if (
      selectedVariantIndex !== null &&
      productData.variants &&
      productData.variants[selectedVariantIndex]
    ) {
      const variant = productData.variants[selectedVariantIndex];
      if (variant.images && variant.images.length > 0) {
        return variant.images;
      }
    }
    return productData.image || [];
  };

  const gallery = getCurrentGallery();

  const handleAddToCart = () => {
    if (!size) {
      alert("Please select a size.");
      return;
    }

    let variantId = null;
    if (
      selectedVariantIndex !== null &&
      productData.variants &&
      productData.variants[selectedVariantIndex]
    ) {
      const v = productData.variants[selectedVariantIndex];
      variantId =
        v.id !== undefined && v.id !== null ? v.id : selectedVariantIndex;
    }
    addToCart(productData._id, size, variantId);
  };

  if (!productData) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-brand-cream">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="bg-brand-cream min-h-screen pb-24">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 uppercase tracking-wider">
          <Link to="/" className="hover:text-brand-black transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            to="/collection"
            className="hover:text-brand-black transition-colors"
          >
            Collection
          </Link>
          <span>/</span>
          <span className="text-brand-black">{productData.category}</span>
        </div>
      </div>

      <FadeIn>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-soft border border-neutral-100 flex flex-col lg:flex-row lg:items-start gap-12 lg:gap-16">
            {/* Image Gallery */}
            <ProductGallery
              gallery={gallery}
              image={image}
              setImage={setImage}
              productName={productData.name}
            />

            {/* Product Details */}
            <div className="lg:w-1/2 flex flex-col">
              <div className="mb-2 text-brand-gold text-xs font-bold tracking-widest uppercase">
                {productData.subCategory}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight mb-4 text-brand-black">
                {productData.name}
              </h1>

              <div className="flex items-center gap-4 mb-8">
                <p className="text-3xl font-semibold text-brand-black">
                  {currency}
                  {productData.price.toFixed(2)}
                </p>
                <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  In Stock
                </span>
              </div>

              <div
                ref={descriptionRef}
                className="bg-[#FCF8F3] border border-[#EADFCF] rounded-2xl p-7 shadow-sm transition-all duration-300"
              >
                <p
                  className={`text-neutral-700 text-[16px] leading-8 whitespace-pre-line tracking-[0.01em] ${
                    expanded ? "" : "line-clamp-6"
                  }`}
                >
                  {productData.description}
                </p>

                {productData.description?.length > 300 && (
                  <button
                    onClick={() => {
                      if (expanded) {
                        setExpanded(false);

                        setTimeout(() => {
                          descriptionRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        }, 100);
                      } else {
                        setExpanded(true);
                      }
                    }}
                    className="
                        mt-5
                        text-[#B88A44]
                        font-semibold
                        tracking-wide
                        transition-all
                        duration-300
                        hover:text-[#9A6F34]
                        hover:translate-x-1
                    "
                  >
                    {expanded ? "Read Less ↑" : "Read Full Description →"}
                  </button>
                )}
              </div>

              <div className="h-px bg-neutral-100 w-full mb-8"></div>

              {/* Color Swatches */}
              {productData.variants && productData.variants.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-semibold uppercase tracking-wider text-brand-black">
                      Color:{" "}
                      <span className="text-neutral-500 ml-2 font-normal capitalize">
                        {productData.variants[selectedVariantIndex]?.color}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {productData.variants.map((v, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedVariantIndex(idx);
                          const newGallery =
                            v.images && v.images.length
                              ? v.images
                              : productData.image || [];
                          setImage(newGallery[0] || "");
                        }}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${selectedVariantIndex === idx ? "ring-2 ring-brand-black ring-offset-2" : "ring-1 ring-neutral-200 hover:ring-neutral-400"}`}
                        title={v.color}
                      >
                        <span
                          className="w-8 h-8 rounded-full shadow-inner border border-black/5"
                          style={{ backgroundColor: v.colorHex || "#eee" }}
                        ></span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              <div className="mb-10">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold uppercase tracking-wider text-brand-black">
                    Select Size
                  </p>
                  <button className="text-xs text-neutral-500 underline hover:text-brand-black">
                    Size Guide
                  </button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                  {productData.sizes &&
                    productData.sizes.map((item, index) => (
                      <button
                        onClick={() => setSize(item)}
                        className={`py-3 rounded-xl border font-medium transition-all ${item === size ? "bg-brand-black text-white border-brand-black shadow-md" : "bg-white text-neutral-700 border-neutral-200 hover:border-brand-black"}`}
                        key={index}
                      >
                        {item}
                      </button>
                    ))}
                </div>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className="btn-primary w-full py-4 text-base rounded-xl shadow-soft group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  Add to Cart
                </span>
              </button>

              <div className="mt-8 pt-8 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-neutral-500">
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-brand-gold"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  <span>Premium Quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-brand-gold"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                  <span>Fast Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-brand-gold"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                  <span>7-Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Related Products */}
      <div className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RelatedProducts
          category={productData.category}
          subCategory={productData.subCategory}
        />
      </div>
    </div>
  );
};

export default Product;