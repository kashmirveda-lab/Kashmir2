import React, { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../../lib/api';
import type { Product, StorefrontVideo } from '../../types';

export function AdminVideoSection({
  videos,
  products,
  onReload,
  notify,
}: {
  videos: StorefrontVideo[];
  products: Product[];
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [title, setTitle] = useState('');
  const [region, setRegion] = useState('Gundbal, Pampore · Kashmir');
  const [caption, setCaption] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [posterUrl, setPosterUrl] = useState('/src/assets/images/story_pampore_valley_1795009090173.jpg');
  const [placement, setPlacement] = useState<'gallery' | 'hero' | 'spotlight'>('gallery');
  const [productLink, setProductLink] = useState('/shop');
  const [productLabel, setProductLabel] = useState('Shop Formulation');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 45 * 1024 * 1024) {
      notify('Video size must be under 45 MB (MP4 / WebM / MOV).', 'error');
      return;
    }
    setUploadingVideo(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.adminUploadMedia(file.name, String(reader.result));
        setVideoUrl(res.url);
        notify('Video uploaded to server media storage');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Video upload failed', 'error');
      } finally {
        setUploadingVideo(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePosterFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPoster(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.adminUploadImage(file.name, String(reader.result));
        setPosterUrl(res.url);
        notify('Video thumbnail uploaded');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Thumbnail upload failed', 'error');
      } finally {
        setUploadingPoster(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) {
      notify('Please enter a video title and upload or paste a video URL.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.adminCreateVideo({
        title: title.trim(),
        region: region.trim(),
        caption: caption.trim(),
        videoUrl: videoUrl.trim(),
        posterUrl: posterUrl.trim(),
        placement,
        productLink: productLink.trim() || '/shop',
        productLabel: productLabel.trim() || 'Shop Formulation',
        isActive: true,
        sortOrder: videos.length + 1,
      });
      setTitle('');
      setCaption('');
      setVideoUrl('');
      notify('Video added to storefront media library');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save video', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2DEE6] pb-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
              Video Upload &amp; Storefront Media Studio
            </h2>
            <p className="text-xs text-[#3E5360] mt-1">
              Upload MP4, WebM, or MOV videos (up to 45 MB) for your Full-Screen Hero Banner or Live Valley Video Showcase.
            </p>
          </div>
          <span className="text-xs font-mono text-[#0D3B49] bg-[#EBF1F5] border border-[#D2DEE6] px-3 py-1 rounded-lg tabular-nums">
            {videos.length} Videos Published
          </span>
        </div>

        <form onSubmit={handleCreateVideo} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Video Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Pampore Autumn Saffron Harvest"
                  className="w-full px-3 py-2.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Display Placement</label>
                <select
                  value={placement}
                  onChange={(e) =>
                    setPlacement(e.target.value as 'gallery' | 'hero' | 'spotlight')
                  }
                  className="w-full px-3 py-2.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg font-medium"
                >
                  <option value="gallery">Live Valley Video Gallery (Homepage)</option>
                  <option value="hero">Full-Screen Top Hero Banner</option>
                  <option value="spotlight">Brand Story Spotlight</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Origin / Region Label</label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Gundbal, Pampore · Kashmir"
                  className="w-full px-3 py-2.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Linked Product Page</label>
                <select
                  value={productLink}
                  onChange={(e) => {
                    const nextLink = e.target.value;
                    setProductLink(nextLink);
                    const found = products.find((p) => `/product/${p.slug}` === nextLink);
                    if (found) setProductLabel(`Shop ${found.name.split(' ').slice(0, 3).join(' ')}`);
                  }}
                  className="w-full px-3 py-2.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                >
                  <option value="/shop">All Formulations (/shop)</option>
                  {products.map((p) => (
                    <option key={p.id} value={`/product/${p.slug}`}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Caption / Description</label>
              <textarea
                rows={2}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Describe harvest steps, batch quality, or preparation method..."
                className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F6F9FB] border border-dashed border-[#0D3B49]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#0F1F28] flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-[#0D3B49]" /> Upload Video File or Paste URL
                </span>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D3B49] text-white font-semibold rounded-lg hover:bg-[#155464] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingVideo ? 'Uploading Video...' : 'Choose MP4 / WebM / MOV'}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleVideoFileUpload}
                    disabled={uploadingVideo}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                required
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="/uploads/... or https://cdn.example.com/harvest.mp4"
                className="w-full px-3 py-2 font-mono bg-white border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <label className="block font-semibold text-[#3E5360] mb-1">Poster Thumbnail URL</label>
                <input
                  type="text"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <label className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EBF1F5] border border-[#D2DEE6] rounded-lg font-semibold cursor-pointer">
                <ImageIcon className="w-3.5 h-3.5" />
                {uploadingPoster ? 'Uploading...' : 'Upload Poster'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePosterFileUpload}
                  disabled={uploadingPoster}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploadingVideo}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#C97A16] hover:bg-[#d88920] text-[#07242C] font-bold rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {saving ? 'Saving Video...' : 'Publish Video to Storefront'}
            </button>
          </div>

          {/* Live Video Preview Stage */}
          <div className="lg:col-span-5 bg-[#07242C] rounded-xl overflow-hidden border border-[#155464] flex flex-col">
            <div className="aspect-video bg-black relative flex items-center justify-center">
              {videoUrl ? (
                <video
                  key={videoUrl}
                  src={videoUrl}
                  poster={posterUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 text-[#F6F9FB]/70 space-y-2">
                  <Film className="w-8 h-8 mx-auto text-[#E6AA3A]" />
                  <p className="text-xs font-medium">Upload or paste a video URL to preview playback</p>
                </div>
              )}
            </div>
            <div className="p-4 text-xs text-[#F6F9FB] space-y-1 border-t border-[#155464]">
              <p className="font-mono uppercase text-[10px] text-[#E6AA3A]">
                Placement: {placement === 'hero' ? 'Full-Screen Hero' : placement === 'gallery' ? 'Valley Gallery' : 'Story Spotlight'}
              </p>
              <p className="font-semibold text-sm truncate">{title || 'Untitled Storefront Video'}</p>
              <p className="text-[#F6F9FB]/75 truncate">{region}</p>
            </div>
          </div>
        </form>
      </div>

      {/* Published Video Library */}
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
          Published Storefront Videos ({videos.length})
        </h3>
        {videos.length === 0 ? (
          <p className="text-xs text-[#647987]">No videos uploaded yet. Use the studio form above to upload your first video.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((v) => (
              <div
                key={v.id}
                className="border border-[#D2DEE6] rounded-xl overflow-hidden bg-[#F6F9FB] flex flex-col"
              >
                <div className="aspect-video bg-[#07242C] relative">
                  <video
                    src={v.videoUrl}
                    poster={v.posterUrl}
                    controls
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-2 text-xs flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono uppercase text-[10px] font-bold text-[#0D3B49] bg-white border border-[#D2DEE6] px-2 py-0.5 rounded">
                        {v.placement}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          v.isActive
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {v.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm text-[#0F1F28] mt-2 line-clamp-1">
                      {v.title}
                    </h4>
                    <p className="text-[#647987] line-clamp-1">{v.region}</p>
                    {v.caption && (
                      <p className="text-[#3E5360] mt-1 line-clamp-2">{v.caption}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#D2DEE6]">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.adminUpdateVideo(v.id, { isActive: !v.isActive });
                        notify(v.isActive ? 'Video hidden from storefront' : 'Video activated');
                        await onReload();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#D2DEE6] rounded-lg font-semibold text-[#0D3B49] hover:bg-[#EBF1F5] cursor-pointer"
                    >
                      {v.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {v.isActive ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.adminDeleteVideo(v.id);
                        notify('Video deleted');
                        await onReload();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-red-700 hover:bg-red-50 rounded-lg font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
