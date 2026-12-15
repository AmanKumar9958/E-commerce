import axios from "axios";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { backendUrl, currency } from "../App";
import { toast } from "react-toastify";
import LoadingSpinner from "../components/LoadingSpinner";

const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"];
const MAX_IMAGES_PER_VARIANT = 4;


const useFilePreviewCache = () => {
  const cacheRef = useRef(new Map());

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  return (file) => {
    const cache = cacheRef.current;
    if (!cache.has(file)) {
      cache.set(file, URL.createObjectURL(file));
    }
    return cache.get(file);
  };
};

const VariantImageSlot = ({ image, getPreviewUrl, onPick, onRemove }) => {
  const isFile = image instanceof File || image instanceof Blob;
  const src = isFile ? getPreviewUrl(image) : image || null;

  return (
    <label className="cursor-pointer relative group">
      {src ? (
        <img className="w-16 h-16 object-cover border bg-white" src={src} alt="" />
      ) : (
        <div className="w-16 h-16 border-2 border-dashed flex justify-center items-center text-gray-400 text-2xl bg-white hover:bg-gray-50">
          +
        </div>
      )}
      <input
        onChange={(e) => {
          const file = e.target.files[0];
          e.target.value = ""; // allow re-picking the same file later
          if (file) onPick(file);
        }}
        type="file"
        accept="image/*"
        hidden
      />
      {src && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 shadow"
          aria-label="Remove image"
        >
          X
        </button>
      )}
    </label>
  );
};

const VariantRow = ({ variant, onChange, onRemove, getPreviewUrl }) => {
  const setImageAt = (i, value) => {
    const images = [...(variant.images || [])];
    images[i] = value;
    onChange({ ...variant, images });
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <div className="flex flex-wrap gap-3 items-center mb-4">
        <input
          value={variant.colorName}
          onChange={(e) => onChange({ ...variant, colorName: e.target.value })}
          placeholder="Color Name"
          className="px-3 py-2 border rounded outline-none flex-1 min-w-[120px]"
        />
        <input
          value={variant.colorHex}
          onChange={(e) => onChange({ ...variant, colorHex: e.target.value })}
          placeholder="#ff0000"
          className="px-3 py-2 border rounded outline-none w-28"
        />
        <input
          value={variant.sku || ""}
          onChange={(e) => onChange({ ...variant, sku: e.target.value })}
          placeholder="SKU"
          className="px-3 py-2 border rounded outline-none flex-1 min-w-[120px]"
        />
        <button
          type="button"
          onClick={onRemove}
          className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 rounded transition-colors"
        >
          Remove
        </button>
      </div>

      <div className="flex gap-2 mt-2">
        {Array.from({ length: MAX_IMAGES_PER_VARIANT }, (_, i) => (
          <VariantImageSlot
            key={i}
            image={variant.images && variant.images[i]}
            getPreviewUrl={getPreviewUrl}
            onPick={(file) => setImageAt(i, file)}
            onRemove={() => setImageAt(i, null)}
          />
        ))}
      </div>
    </div>
  );
};

const EditModal = ({ isOpen, onClose, product, onUpdate, submitting }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("Topwear");
  const [bestseller, setBestseller] = useState(false);
  const [exclusive, setExclusive] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [variants, setVariants] = useState([]);

  const getPreviewUrl = useFilePreviewCache();

  useEffect(() => {
    if (!product) return;

    setName(product.name || "");
    setDescription(product.description || "");
    setPrice(product.price ?? "");
    setCategory(product.category || "Men");
    setSubCategory(product.subCategory || "Topwear");
    setBestseller(Boolean(product.bestseller));
    setExclusive(Boolean(product.exclusive));
    setSizes(product.sizes || []);

    // Deep copy so edits don't mutate the original list data
    setVariants(
      (product.variants || []).map((v) => ({
        ...v,
        images: [...(v.images || [])],
      })),
    );
  }, [product]);

  if (!isOpen || !product) return null;

  const updateVariantAt = (idx, next) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? next : v)));
  };

  const removeVariantAt = (idx) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      { colorName: "", colorHex: "", sku: "", stock: {}, images: [] },
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    onUpdate({
      id: product._id,
      name: name.trim(),
      description: description.trim(),
      price,
      category,
      subCategory,
      bestseller,
      exclusive,
      sizes,
      variants,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Product</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block mb-2 font-medium text-gray-700">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border p-2 rounded outline-none"
              required
            />
          </div>
          <div>
            <label className="block mb-2 font-medium text-gray-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded h-32 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-2 font-medium text-gray-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border p-2 rounded outline-none"
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Kids">Kids</option>
              </select>
            </div>
            <div>
              <label className="block mb-2 font-medium text-gray-700">Sub Category</label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full border p-2 rounded outline-none"
              >
                <option value="Topwear">Topwear</option>
                <option value="Bottomwear">Bottomwear</option>
                <option value="Winterwear">Winterwear</option>
              </select>
            </div>
            <div>
              <label className="block mb-2 font-medium text-gray-700">Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border p-2 rounded outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 font-medium text-gray-700">Sizes</label>
            <div className="flex gap-3 flex-wrap">
              {SIZE_OPTIONS.map((size) => (
                <div
                  key={size}
                  onClick={() =>
                    setSizes((prev) =>
                      prev.includes(size)
                        ? prev.filter((s) => s !== size)
                        : [...prev, size],
                    )
                  }
                  className={`cursor-pointer border px-4 py-2 rounded transition-colors ${
                    sizes.includes(size)
                      ? "bg-black text-white border-black"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {size}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 border-t pt-4">
            <h3 className="font-bold text-gray-800 mb-3">Manage Variants (Colors)</h3>
            <div className="flex flex-col gap-4">
              {variants.map((v, idx) => (
                <VariantRow
                  key={v.id || idx}
                  variant={v}
                  getPreviewUrl={getPreviewUrl}
                  onChange={(next) => updateVariantAt(idx, next)}
                  onRemove={() => removeVariantAt(idx)}
                />
              ))}
              <button
                type="button"
                onClick={addVariant}
                className="self-start px-4 py-2 border-2 border-black bg-white hover:bg-black hover:text-white rounded transition-colors text-sm font-bold uppercase"
              >
                + Add Variant
              </button>
            </div>
          </div>

          <div className="flex gap-8 mt-2 border-t pt-4">
            <div className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={bestseller}
                onChange={(e) => setBestseller(e.target.checked)}
                id="bestseller"
                className="w-5 h-5 cursor-pointer accent-black"
              />
              <label htmlFor="bestseller" className="cursor-pointer select-none font-medium text-gray-700">
                Bestseller
              </label>
            </div>
            <div className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exclusive}
                onChange={(e) => setExclusive(e.target.checked)}
                id="exclusive"
                className="w-5 h-5 cursor-pointer accent-black"
              />
              <label htmlFor="exclusive" className="cursor-pointer select-none font-medium text-gray-700">
                Exclusive
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 border rounded-lg hover:bg-gray-50 bg-white text-gray-700 font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 font-medium transition-colors disabled:opacity-50"
            >
              {submitting ? "Updating..." : "Update Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const List = ({ token }) => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchList = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + "/api/product/list");
      if (response.data.success) {
        setList(response.data.products.reverse());
      } else {
        toast.error(response.data.message || "Failed to load products");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const removeProduct = async (id) => {
    try {
      const response = await axios.post(
        backendUrl + "/api/product/remove",
        { id },
        { headers: { token } },
      );
      if (response.data.success) {
        toast.success(response.data.message);
        await fetchList();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleUpdateProduct = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("id", data.id);
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", data.price);
      formData.append("category", data.category);
      formData.append("subCategory", data.subCategory);
      formData.append("sizes", JSON.stringify(data.sizes));
      formData.append("bestseller", data.bestseller);
      formData.append("exclusive", data.exclusive);

      // Field name pattern: variant_<variantIndex>_image_<imageIndex>.
      // Must match the backend regex, and the route's multer middleware
      // must be upload.any() — a fixed field whitelist will silently drop
      // these dynamic field names before req.files is populated.
      const variantsMeta = data.variants.map((v, variantIndex) => {
        const images = (v.images || []).map((img, imageIndex) => {
          if (typeof img === "string") return img;
          if (img instanceof File || img instanceof Blob) {
            formData.append(`variant_${variantIndex}_image_${imageIndex}`, img);
            return null;
          }
          return null;
        });

        return {
          id: v.id,
          colorName: v.colorName,
          colorHex: v.colorHex,
          sku: v.sku,
          stock: v.stock || {},
          images,
        };
      });

      formData.append("variants", JSON.stringify(variantsMeta));

      const response = await axios.post(backendUrl + "/api/product/update", formData, {
        headers: { token },
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setIsEditModalOpen(false);
        await fetchList();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  return (
    <>
      <p className="mb-2">All Products List</p>
      <div className="flex flex-col gap-2">
        <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b className="text-center">Action</b>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          list.map((item) => (
            <div
              className="grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border text-sm"
              key={item._id}
            >
              <img className="w-12 h-12 object-cover" src={item.image[0]} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>
                {currency}
                {item.price}
              </p>
              <div className="flex justify-center items-center gap-2 text-right md:text-center">
                <button
                  onClick={() => handleEditClick(item)}
                  className="px-3 py-1 bg-blue-50 text-blue-600 rounded border border-blue-200 hover:bg-blue-100 text-xs font-semibold"
                >
                  Edit
                </button>
                <p
                  onClick={() => removeProduct(item._id)}
                  className="cursor-pointer text-lg text-red-500 hover:text-red-700 ml-2"
                >
                  X
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      <EditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        product={editingProduct}
        onUpdate={handleUpdateProduct}
        submitting={isSubmitting}
      />
    </>
  );
};

export default List;