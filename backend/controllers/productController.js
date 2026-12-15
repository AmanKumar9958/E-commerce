import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import productModel from "../models/productModel.js";
import userModel from "../models/userModel.js";

// Shared helpers
const uploadFile = async (file) => {
  const result = await cloudinary.uploader.upload(file.path, {
    resource_type: "image",
  });
  return result.secure_url;
};

const safeJSONParse = (value, fallback) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const toBool = (value) => value === true || value === "true";


// Add product
const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
      exclusive,
    } = req.body;

    if (!name || !description || !price || !category || !subCategory) {
      return res.json({
        success: false,
        message: "Missing required product fields",
      });
    }

    const priceNumber = Number(price);
    if (!Number.isFinite(priceNumber) || priceNumber < 0) {
      return res.json({ success: false, message: "Invalid price" });
    }

    // multer's upload.any() gives req.files as a flat array
    const files = req.files || [];

    // default cover images (image1..image4)
    const imageFields = ["image1", "image2", "image3", "image4"];
    const defaultImages = [];
    for (const f of files) {
      if (imageFields.includes(f.fieldname)) {
        defaultImages.push(await uploadFile(f));
      }
    }

    let parsedVariants = safeJSONParse(req.body.variants, []);
    if (!Array.isArray(parsedVariants)) parsedVariants = [];

    for (const variant of parsedVariants) {
      variant.images = Array.isArray(variant.images) ? variant.images : [];
      if (!variant.id) {
        variant.id = new mongoose.Types.ObjectId().toString();
      }
    }

    // dynamic variant image fields: variant_<index>_images
    for (const f of files) {
      if (imageFields.includes(f.fieldname)) continue;
      const match = f.fieldname.match(/^variant_(\d+)_images?$/);
      if (!match) continue;
      const idx = Number(match[1]);
      if (Number.isNaN(idx) || !parsedVariants[idx]) continue;
      parsedVariants[idx].images.push(await uploadFile(f));
    }

    const product = new productModel({
      name,
      description,
      category,
      price: priceNumber,
      subCategory,
      bestseller: toBool(bestseller),
      exclusive: toBool(exclusive),
      sizes: safeJSONParse(sizes, []),
      image: defaultImages,
      variants: parsedVariants,
      date: Date.now(),
    });

    await product.save();

    res.json({ success: true, message: "Product Added" });
  } catch (error) {
    console.error("[addProduct]", error);
    res.json({ success: false, message: error.message });
  }
};

// List products
const listProducts = async (req, res) => {
  try {
    const products = await productModel.find({});
    res.json({ success: true, products });
  } catch (error) {
    console.error("[listProducts]", error);
    res.json({ success: false, message: error.message });
  }
};

// Remove product
const removeProduct = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.json({ success: false, message: "Product id is required" });
    }

    await productModel.findByIdAndDelete(id);

    await userModel.updateMany({}, { $unset: { [`cartData.${id}`]: "" } });

    res.json({ success: true, message: "Product Removed" });
  } catch (error) {
    console.error("[removeProduct]", error);
    res.json({ success: false, message: error.message });
  }
};

// Single product
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.json({ success: false, message: "Product id is required" });
    }

    const product = await productModel.findById(productId);
    if (!product) {
      return res.json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, product });
  } catch (error) {
    console.error("[singleProduct]", error);
    res.json({ success: false, message: error.message });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const {
      id,
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
      exclusive,
      variants,
    } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.json({ success: false, message: "Invalid product id" });
    }

    const priceNumber = Number(price);
    if (!Number.isFinite(priceNumber) || priceNumber < 0) {
      return res.json({ success: false, message: "Invalid price" });
    }

    const product = await productModel.findById(id);
    if (!product) {
      return res.json({ success: false, message: "Product not found" });
    }

    product.name = name;
    product.description = description;
    product.price = priceNumber;
    product.category = category;
    product.subCategory = subCategory;
    product.sizes = safeJSONParse(sizes, product.sizes);
    product.bestseller = toBool(bestseller);
    product.exclusive = toBool(exclusive);

    // Variants

    // The client sends the full, current variants array as JSON: existing
    // Cloudinary URLs stay in their original slot, removed/replaced slots
    // are sent as null, and any newly picked file for a slot is attached
    // separately as a multipart field named
    // `variant_<variantIndex>_image_<imageIndex>`.

    let parsedVariants = safeJSONParse(variants, []);
    if (!Array.isArray(parsedVariants)) parsedVariants = [];

    const files = req.files || [];

    const finalVariants = parsedVariants.map((v) => ({
      id: v.id || new mongoose.Types.ObjectId().toString(),
      colorName: (v.colorName || "").trim(),
      colorHex: v.colorHex || "",
      sku: v.sku || "",
      stock: v.stock || {},
      images: Array.isArray(v.images) ? [...v.images] : [],
    }));

    for (const file of files) {
      const match = file.fieldname.match(/^variant_(\d+)_image_(\d+)$/);
      if (!match) continue;

      const variantIndex = Number(match[1]);
      const imageIndex = Number(match[2]);
      if (!finalVariants[variantIndex]) continue;

      finalVariants[variantIndex].images[imageIndex] = await uploadFile(file);
    }

    finalVariants.forEach((v) => {
      v.images = v.images.filter(
        (img) => typeof img === "string" && img.length > 0,
      );
    });

    product.variants = finalVariants;
    product.markModified("variants");
    await product.save();

    res.json({ success: true, message: "Product Updated" });
  } catch (error) {
    console.error("[updateProduct]", error);
    res.json({ success: false, message: error.message });
  }
};

export {
  listProducts,
  addProduct,
  removeProduct,
  singleProduct,
  updateProduct,
};