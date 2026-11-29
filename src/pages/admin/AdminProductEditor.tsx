import React, { useState } from 'react';
import { Film, Plus, Trash2, Upload, X } from 'lucide-react';
import { api } from '../../lib/api';
import { VideoMediaPlayer } from '../../components/VideoMediaPlayer';
import type { Category, Product, ProductSpecification, ProductVariant } from '../../types';

export function AdminProductEditor({
  product,
  categories,
  allProducts,
  onClose,
  onSaved,
  notify,
}: {
  product: Product | null;
  categories: Category[];
  allProducts: Product[];
  onClose: () => void;
  onSaved: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [name, setName] = useState(product?.name || '');
  const [shortDescription, setShortDescription] = useState(product?.shortDescription || '');
  const [description, setDescription] = useState(product?.description || '');
  const [mrp, setMrp] = useState(String(product?.mrp ?? 1200));
  const [sellingPrice, setSellingPrice] = useState(String(product?.sellingPrice ?? 990));
  const [sku, setSku] = useState(product?.sku || `KA-${Math.floor(1000 + Math.random() * 9000)}`);
  const [stockQuantity, setStockQuantity] = useState(String(product?.stockQuantity ?? 25));
  const [lowStockThreshold, setLowStockThreshold] = useState(
    String(product?.lowStockThreshold ?? 10)
  );
  const [categoryId, setCategoryId] = useState(product?.categoryId || categories[0]?.id || '');
  const [weight, setWeight] = useState(product?.weight || '100g');
  const [images, setImages] = useState<string[]>(
    product?.images?.length ? product.images : ['/src/assets/images/cat_saffron_1795009090608.jpg']
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const [videos, setVideos] = useState<string[]>(product?.videos || []);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [variants, setVariants] = useState<ProductVariant[]>(product?.variants || []);
  const [ingredients, setIngredients] = useState(product?.ingredients || '');
  const [usageInstructions, setUsageInstructions] = useState(product?.usageInstructions || '');
  const [benefitsText, setBenefitsText] = useState((product?.benefits || []).join('\n'));
  const [specifications, setSpecifications] = useState<ProductSpecification[]>(
    product?.specifications || [{ key: 'Origin', value: 'Pampore, Kashmir' }]
  );
  const [relatedIds, setRelatedIds] = useState<string[]>(product?.relatedIds || []);
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription || '');
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isBestSeller, setIsBestSeller] = useState(product?.isBestSeller ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? true);
  const [isSpecialOffer, setIsSpecialOffer] = useState(product?.isSpecialOffer ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.readAsDataURL(file);
      });
      const res = await api.adminUploadImage(file.name, dataUrl);
      setImages((prev) => [...prev, res.url]);
      notify('Image uploaded');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read video file'));
        reader.readAsDataURL(file);
      });
      const res = await api.adminUploadMedia(file.name, dataUrl);
      setVideos((prev) => [...prev, res.url]);
      notify('Video uploaded');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Video upload failed', 'error');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name,
      shortDescription,
      description,
      mrp: Number(mrp),
      sellingPrice: Number(sellingPrice),
      sku,
      stockQuantity: Number(stockQuantity),
      lowStockThreshold: Number(lowStockThreshold),
      categoryId,
      weight,
      images,
      videos,
      variants,
      ingredients,
      usageInstructions,
      benefits: benefitsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      specifications: specifications.filter((s) => s.key.trim() && s.value.trim()),
      relatedIds,
      seoTitle: seoTitle || `${name} | Kashmir Ayurveda`,
      seoDescription: seoDescription || shortDescription,
      isFeatured,
      isBestSeller,
      isNewArrival,
      isSpecialOffer,
      isActive,
    };

    try {
      if (product) {
        await api.adminUpdateProduct(product.id, payload);
        notify('Product updated');
      } else {
        await api.adminCreateProduct(payload);
        notify('Product created');
      }
      await onSaved();
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-xl border border-[#D2DEE6] shadow-2xl max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-[#F6F9FB] border-b border-[#D2DEE6] flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            {product ? `Edit Product · ${product.name}` : 'Add New Product'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#3E5360] hover:bg-[#D2DEE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">SKU *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3.5 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">MRP (₹) *</label>
              <input
                type="number"
                required
                min={1}
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                required
                min={0}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Low Stock Alert Threshold
              </label>
              <input
                type="number"
                min={1}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Default Weight / Pack
              </label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 2g Glass Jar"
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E5360] mb-1">
              Short Description *
            </label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E5360] mb-1">
              Full Product Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* Multiple Product Images */}
          <div className="space-y-3 border-t border-[#D2DEE6] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F1F28]">
                Product Images ({images.length})
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B49] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image File'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 px-3 py-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (newImageUrl.trim()) {
                    setImages((prev) => [...prev, newImageUrl.trim()]);
                    setNewImageUrl('');
                  }
                }}
                className="px-3 py-1.5 text-xs font-semibold border border-[#D2DEE6] rounded-lg cursor-pointer"
              >
                Add URL
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {images.map((url, idx) => (
                <div key={idx} className="relative w-24 h-20 rounded-lg overflow-hidden border border-[#D2DEE6]">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Product Videos */}
          <div className="space-y-3 border-t border-[#D2DEE6] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F1F28] inline-flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#C97A16]" />
                Product Videos ({videos.length})
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B49] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingVideo ? 'Uploading Video...' : 'Upload Video (MP4/WebM/MOV)'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newVideoUrl}
                onChange={(e) => setNewVideoUrl(e.target.value)}
                placeholder="Or paste MP4 / YouTube / Vimeo video URL..."
                className="flex-1 px-3 py-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (newVideoUrl.trim()) {
                    setVideos((prev) => [...prev, newVideoUrl.trim()]);
                    setNewVideoUrl('');
                  }
                }}
                className="px-3 py-1.5 text-xs font-semibold border border-[#D2DEE6] rounded-lg cursor-pointer"
              >
                Add Video URL
              </button>
            </div>
            {videos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {videos.map((vUrl, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[16/10] rounded-lg overflow-hidden border border-[#D2DEE6] bg-[#07242C]"
                  >
                    <VideoMediaPlayer src={vUrl} title={`Video ${idx + 1}`} compact />
                    <button
                      type="button"
                      onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove video"
                      className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants */}
          <div className="space-y-3 border-t border-[#D2DEE6] pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F1F28]">
                Weight &amp; Pack Variants
              </label>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    {
                      label: 'New Pack',
                      weight: '100g',
                      mrp: Number(mrp),
                      sellingPrice: Number(sellingPrice),
                      sku: `${sku}-V${prev.length + 1}`,
                      stock: 15,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B49] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Variant
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-6 gap-2 items-center bg-[#F6F9FB] p-2.5 rounded-lg">
                <input
                  type="text"
                  placeholder="Label"
                  value={v.label}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                    )
                  }
                  className="col-span-2 px-2 py-1 text-xs bg-white border border-[#D2DEE6] rounded"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, sku: e.target.value } : item))
                    )
                  }
                  className="px-2 py-1 text-xs font-mono bg-white border border-[#D2DEE6] rounded"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={v.sellingPrice}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, sellingPrice: Number(e.target.value) } : item
                      )
                    )
                  }
                  className="px-2 py-1 text-xs bg-white border border-[#D2DEE6] rounded"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, stock: Number(e.target.value) } : item
                      )
                    )
                  }
                  className="px-2 py-1 text-xs bg-white border border-[#D2DEE6] rounded"
                />
                <button
                  type="button"
                  onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-red-700 justify-self-end p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#D2DEE6] pt-4">
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Ingredients</label>
              <textarea
                rows={2}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                Usage Instructions
              </label>
              <textarea
                rows={2}
                value={usageInstructions}
                onChange={(e) => setUsageInstructions(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3E5360] mb-1">
              Key Health &amp; Wellness Benefits (one benefit per line)
            </label>
            <textarea
              rows={4}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              placeholder="e.g. 100% Sugar-Free & Diabetic-Friendly: Enjoy traditional Kashmiri Kehwa with zero refined sugar."
              className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* Specifications */}
          <div className="space-y-2 border-t border-[#D2DEE6] pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F1F28]">
                Product Specifications
              </label>
              <button
                type="button"
                onClick={() => setSpecifications((prev) => [...prev, { key: '', value: '' }])}
                className="text-xs font-semibold text-[#0D3B49] cursor-pointer"
              >
                + Add Spec
              </button>
            </div>
            {specifications.map((sp, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Attribute (e.g. Origin)"
                  value={sp.key}
                  onChange={(e) =>
                    setSpecifications((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, key: e.target.value } : s))
                    )
                  }
                  className="flex-1 px-3 py-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. Pampore)"
                  value={sp.value}
                  onChange={(e) =>
                    setSpecifications((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s))
                    )
                  }
                  className="flex-1 px-3 py-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded"
                />
                <button
                  type="button"
                  onClick={() => setSpecifications((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-red-700 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* SEO & Related Products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#D2DEE6] pt-4">
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>

          {/* Related Products */}
          <div className="border-t border-[#D2DEE6] pt-4">
            <label className="block text-xs font-semibold text-[#3E5360] mb-2">
              Related Products
            </label>
            <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
              {allProducts
                .filter((p) => p.id !== product?.id)
                .map((p) => {
                  const selected = relatedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setRelatedIds((prev) =>
                          selected ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                        selected
                          ? 'bg-[#0D3B49] text-white border-[#0D3B49]'
                          : 'bg-[#F6F9FB] text-[#3E5360] border-[#D2DEE6]'
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-5 border-t border-[#D2DEE6] pt-4 text-xs font-medium">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Active (Visible in Store)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured Product
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} />
              Best Seller
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} />
              New Arrival
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isSpecialOffer} onChange={(e) => setIsSpecialOffer(e.target.checked)} />
              Special Offer
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#D2DEE6]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#D2DEE6] rounded-lg text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#0D3B49] text-white rounded-lg text-xs font-semibold hover:bg-[#155464] cursor-pointer"
            >
              {saving ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
