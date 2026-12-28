import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Edit2,
  Eye,
  EyeOff,
  ImagePlus,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import {
  allocateNextSku,
  deleteProductMediaFile,
  deleteProductPermanently,
  fetchAdminProducts,
  fetchAllCollections,
  fetchCustomColours,
  fetchNextSkuPreview,
  getPublicMediaUrl,
  isDuplicateSkuError,
  isMediaPreviewConfigured,
  isMediaUploadConfigured,
  reorderProductMedia,
  saveCustomColours,
  saveProductWithVariants,
  updateProductFlags,
  updateProductMediaMetadata,
  uploadProductMediaFile,
} from '../../lib/adminApi';
import { getSkuPrefixForCategory } from '../../lib/skuGenerator';
import { downloadCsvTemplate, parseProductsCsv, slugifyProductName } from '../../lib/csvImport';
import { formatPriceMinor } from '../../lib/commerce';
import {
  filterCollectionsForProduct,
  formatDepartmentLabel,
  formatDivisionLabel,
  isCollectionCompatible,
  shouldShowDressLength,
} from '../../lib/categoryFiltering';
import {
  getDefaultSubcategoryForCategory,
  getSubcategoryOptionsForCategory,
} from '../../lib/subcategoryOptions';
import {
  getCategoryDescriptionTemplate,
  hasCustomizedDescriptions,
  type ProductDescriptionFields,
} from '../../lib/categoryDescriptions';
import {
  MULTICOLOUR_GRADIENT,
  formatColourSummary,
  hydrateProductColours,
  isMulticolourSwatch,
  type SavedProductColour,
} from '../../lib/colourPalette';
import { JEWELLERY_SIZE_OPTIONS, SAREE_SIZE_OPTIONS, STANDARD_GARMENT_SIZES } from '../../types/commerce';
import type { AdminCollectionRow, AdminMediaRow, AdminProductRow, AdminVariantRow } from './AdminTypes';
import { ColourPaletteModal } from './ColourPaletteModal';

const PAGE_SIZE = 15;
const SUPPORTED_CURRENCIES = ['INR', 'GBP', 'USD', 'CAD', 'AUD'] as const;

interface EditorVariant {
  id?: string;
  sku: string;
  size_label: string;
  price_major: string;
  stock_quantity: string;
  unlimited_stock: boolean;
  is_active: boolean;
}

export function AdminProductsView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [rows, setRows] = useState<AdminProductRow[]>([]);
  const [collections, setCollections] = useState<AdminCollectionRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Add / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [skuAutoMode, setSkuAutoMode] = useState(true);
  const [skuLoading, setSkuLoading] = useState(false);
  const [skuPreviewError, setSkuPreviewError] = useState('');
  const skuRequestIdRef = useRef(0);
  const [slug, setSlug] = useState('');
  const [department, setDepartment] = useState<'clothing' | 'jewellery' | 'accessories'>('clothing');
  const [division, setDivision] = useState<'everyday' | 'signature' | ''>('signature');
  const [collectionId, setCollectionId] = useState('');
  const [originalCollectionId, setOriginalCollectionId] = useState('');
  const [originalSubcategory, setOriginalSubcategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [selectedColours, setSelectedColours] = useState<SavedProductColour[]>([]);
  const [customColours, setCustomColours] = useState<SavedProductColour[]>([]);
  const [colourModalOpen, setColourModalOpen] = useState(false);
  const [dressLength, setDressLength] = useState<'' | 'short' | 'knee-length' | 'midi' | 'long'>('');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [priceMajor, setPriceMajor] = useState('');
  const [salePriceMajor, setSalePriceMajor] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('3');
  const [trackInventory, setTrackInventory] = useState(true);
  const [saleMode, setSaleMode] = useState<'standard' | 'custom_made' | 'wholesale' | 'enquiry_only'>('standard');
  const [wholesaleMinQty, setWholesaleMinQty] = useState('');
  const [shortNote, setShortNote] = useState('');
  const [description, setDescription] = useState('');
  const [craftsmanshipNote, setCraftsmanshipNote] = useState('');
  const [fabricStatus, setFabricStatus] = useState('Confirmed upon enquiry');
  const [embroideryStatus, setEmbroideryStatus] = useState('Confirmed upon enquiry');
  const [careInstructions, setCareInstructions] = useState('');
  const [descEdited, setDescEdited] = useState<Record<keyof ProductDescriptionFields, boolean>>({
    shortNote: false,
    description: false,
    craftsmanshipNote: false,
    careInstructions: false,
  });
  const [appliedTemplateSlug, setAppliedTemplateSlug] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [variants, setVariants] = useState<EditorVariant[]>([]);
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [existingMedia, setExistingMedia] = useState<AdminMediaRow[]>([]);
  const [mediaBusyId, setMediaBusyId] = useState<string | null>(null);

  // CSV Bulk upload modal
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvPreviewCount, setCsvPreviewCount] = useState<number | null>(null);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, colRows, savedCustom] = await Promise.all([
        fetchAdminProducts(session, {
          page,
          pageSize: PAGE_SIZE,
          search,
          department: deptFilter,
          collectionId: categoryFilter,
          status: statusFilter,
        }),
        fetchAllCollections(session),
        fetchCustomColours(session),
      ]);
      setRows(prodRes.rows);
      setTotal(prodRes.total);
      setCollections(colRows);
      setCustomColours(savedCustom);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load products.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, page, search, deptFilter, categoryFilter, statusFilter, onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const resetEditor = () => {
    setEditingId(null);
    setName('');
    setSku('');
    setSkuAutoMode(true);
    setSkuLoading(false);
    setSkuPreviewError('');
    skuRequestIdRef.current += 1;
    setSlug('');
    setDepartment('clothing');
    setDivision('signature');
    setCollectionId('');
    setOriginalCollectionId('');
    setOriginalSubcategory('');
    setSubcategory('');
    setSelectedColours([]);
    setColourModalOpen(false);
    setDressLength('');
    setCurrencyCode('INR');
    setPriceMajor('');
    setSalePriceMajor('');
    setLowStockThreshold('3');
    setTrackInventory(true);
    setSaleMode('standard');
    setWholesaleMinQty('');
    setShortNote('');
    setDescription('');
    setCraftsmanshipNote('');
    setFabricStatus('Confirmed upon enquiry');
    setEmbroideryStatus('Confirmed upon enquiry');
    setCareInstructions('');
    setDescEdited({
      shortNote: false,
      description: false,
      craftsmanshipNote: false,
      careInstructions: false,
    });
    setAppliedTemplateSlug(null);
    setIsPublished(false);
    setIsFeatured(false);
    setIsBestSeller(false);
    setRemovedVariantIds([]);
    setPendingFiles([]);
    setExistingMedia([]);
    setVariants(
      STANDARD_GARMENT_SIZES.map((s) => ({
        sku: '',
        size_label: s,
        price_major: '',
        stock_quantity: '0',
        unlimited_stock: false,
        is_active: true,
      })),
    );
  };

  const openCreate = () => {
    resetEditor();
    setEditorOpen(true);
  };

  const openEdit = (p: AdminProductRow, duplicate = false) => {
    setEditingId(duplicate ? null : p.id);
    setName(duplicate ? `${p.name} (Copy)` : p.name);
    setSku(duplicate ? '' : p.reference_code);
    setSkuAutoMode(duplicate);
    setSkuLoading(false);
    setSkuPreviewError('');
    setSlug(duplicate ? '' : p.slug);
    setDepartment(p.department);
    setDivision(p.division || '');
    setCollectionId(p.collection_id);
    setOriginalCollectionId(duplicate ? '' : p.collection_id);
    setOriginalSubcategory(duplicate ? '' : p.subcategory || '');
    if (duplicate) {
      const dupCol = collections.find((c) => c.id === p.collection_id) || null;
      const validOpts = getSubcategoryOptionsForCategory(dupCol, p.division || '');
      const matched = validOpts.find((o) => o.slug === (p.subcategory || ''));
      setSubcategory(matched ? matched.slug : validOpts[0]?.slug || dupCol?.slug || '');
      if (dupCol) {
        void previewSkuForCategory(dupCol);
      }
    } else {
      setSubcategory(p.subcategory || '');
    }
    setSelectedColours(hydrateProductColours(p.colors, p.color_summary, customColours));
    setColourModalOpen(false);
    setDressLength(p.dress_length || '');
    setCurrencyCode(p.currency_code || 'INR');
    setPriceMajor(p.price_minor !== null ? String(p.price_minor / 100) : '');
    setSalePriceMajor(p.sale_price_minor !== null ? String(p.sale_price_minor / 100) : '');
    setLowStockThreshold(String(p.low_stock_threshold ?? 3));
    setTrackInventory(p.track_inventory !== false);
    setSaleMode(p.sale_mode);
    setWholesaleMinQty(p.wholesale_min_qty ? String(p.wholesale_min_qty) : '');
    setShortNote(p.short_note || '');
    setDescription(p.description || '');
    setCraftsmanshipNote(p.craftsmanship_note || '');
    setFabricStatus(p.fabric_status || 'Confirmed upon enquiry');
    setEmbroideryStatus(p.embroidery_status || 'Confirmed upon enquiry');
    setCareInstructions(p.care_instructions || '');
    // Always preserve saved descriptions when opening an existing product (or copy).
    setDescEdited({
      shortNote: Boolean((p.short_note || '').trim()),
      description: Boolean((p.description || '').trim()),
      craftsmanshipNote: Boolean((p.craftsmanship_note || '').trim()),
      careInstructions: Boolean((p.care_instructions || '').trim()),
    });
    setAppliedTemplateSlug(null);
    setIsPublished(duplicate ? false : p.is_published);
    setIsFeatured(p.is_featured);
    setIsBestSeller(p.is_best_seller);
    setRemovedVariantIds([]);
    setPendingFiles([]);
    const sortedMedia = [...(duplicate ? [] : p.product_media || [])].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    setExistingMedia(sortedMedia);
    const sortedVariants = [...(p.product_variants || [])].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    setVariants(
      sortedVariants.length > 0
        ? sortedVariants.map((v) => ({
            id: duplicate ? undefined : v.id,
            sku: duplicate ? '' : v.sku || '',
            size_label: v.size_label,
            price_major: v.price_minor !== null ? String(v.price_minor / 100) : '',
            stock_quantity: v.stock_quantity !== null ? String(v.stock_quantity) : '0',
            unlimited_stock: v.stock_quantity === null,
            is_active: v.is_active !== false,
          }))
        : (p.sizes.length ? p.sizes : ['Free Size']).map((s) => ({
            sku: '',
            size_label: s,
            price_major: '',
            stock_quantity: '0',
            unlimited_stock: false,
            is_active: true,
          })),
    );
    setEditorOpen(true);
  };

  const handleDepartmentChange = (nextDept: 'clothing' | 'jewellery' | 'accessories') => {
    setDepartment(nextDept);
    const nextDiv: 'everyday' | 'signature' | '' = nextDept === 'accessories' ? '' : division;
    if (nextDept === 'accessories') setDivision('');
    if (!shouldShowDressLength(nextDept)) setDressLength('');
    const currentCol = collections.find((c) => c.id === collectionId);
    if (currentCol && !isCollectionCompatible(currentCol, nextDept, nextDiv)) {
      setCollectionId('');
      setSubcategory('');
      if (!editingId && skuAutoMode) setSku('');
    } else if (currentCol) {
      const validSubs = getSubcategoryOptionsForCategory(currentCol, nextDiv);
      if (!validSubs.some((s) => s.slug === subcategory)) {
        setSubcategory(validSubs[0]?.slug || '');
      }
    } else {
      setSubcategory('');
      if (!editingId && skuAutoMode) setSku('');
    }
    if (!editingId && nextDept === 'jewellery') {
      setVariants(
        JEWELLERY_SIZE_OPTIONS.map((s) => ({
          sku: '',
          size_label: s,
          price_major: '',
          stock_quantity: '0',
          unlimited_stock: false,
          is_active: true,
        })),
      );
    }
  };

  const handleDivisionChange = (nextDiv: 'everyday' | 'signature' | '') => {
    setDivision(nextDiv);
    const currentCol = collections.find((c) => c.id === collectionId);
    if (currentCol && !isCollectionCompatible(currentCol, department, nextDiv)) {
      setCollectionId('');
      setSubcategory('');
      if (!editingId && skuAutoMode) setSku('');
    } else if (currentCol) {
      const preserved =
        editingId && currentCol.id === originalCollectionId ? originalSubcategory : undefined;
      const validSubs = getSubcategoryOptionsForCategory(currentCol, nextDiv, preserved);
      if (!validSubs.some((s) => s.slug === subcategory)) {
        setSubcategory(validSubs[0]?.slug || '');
      }
    } else {
      setSubcategory('');
      if (!editingId && skuAutoMode) setSku('');
    }
  };

  const applyDescriptionTemplate = (slugValue: string, forceReplace = false) => {
    const tpl = getCategoryDescriptionTemplate(slugValue);
    if (!tpl) return;
    const isCustom = hasCustomizedDescriptions(
      { shortNote, description, craftsmanshipNote, careInstructions },
      descEdited,
    );
    if (!forceReplace && isCustom) {
      const ok = window.confirm('Replace your customized descriptions with the new category suggestions?');
      if (!ok) return;
    }
    setShortNote(tpl.shortNote);
    setDescription(tpl.description);
    setCraftsmanshipNote(tpl.craftsmanshipNote);
    setCareInstructions(tpl.careInstructions);
    setDescEdited({
      shortNote: false,
      description: false,
      craftsmanshipNote: false,
      careInstructions: false,
    });
    setAppliedTemplateSlug(slugValue);
  };

  const handleRestoreSuggestedDescriptions = () => {
    const picked = collections.find((c) => c.id === collectionId);
    if (!picked) {
      onNotify('Select a category first to restore suggested descriptions.', 'err');
      return;
    }
    const tpl = getCategoryDescriptionTemplate(picked.slug);
    if (!tpl) {
      onNotify(`No suggested template available for "${picked.title}".`, 'err');
      return;
    }
    const isCustom = hasCustomizedDescriptions(
      { shortNote, description, craftsmanshipNote, careInstructions },
      descEdited,
    );
    if (isCustom && !window.confirm('Replace your customized descriptions with the new category suggestions?')) {
      return;
    }
    applyDescriptionTemplate(picked.slug, true);
    onNotify(`Restored suggested descriptions for ${picked.title}.`, 'ok');
  };

  const handleAddCustomColour = async (colour: SavedProductColour) => {
    const next = [...customColours, colour];
    setCustomColours(next);
    const result = await saveCustomColours(session, next);
    if (result.syncedToDb) {
      onNotify(`Custom colour "${colour.name}" saved for future listings.`, 'ok');
    } else {
      onNotify(`Custom colour "${colour.name}" saved on this product & browser.`, 'ok');
    }
  };

  const compatibleCategories = filterCollectionsForProduct(
    collections,
    department,
    division,
    editingId ? collectionId : undefined,
  );

  const selectedCategory = collections.find((c) => c.id === collectionId) || null;
  const preserveSavedSub =
    editingId && selectedCategory && selectedCategory.id === originalCollectionId
      ? originalSubcategory
      : undefined;
  const subcategoryOptions = getSubcategoryOptionsForCategory(
    selectedCategory,
    division,
    preserveSavedSub,
  );

  const toolbarCategories =
    deptFilter === 'all'
      ? collections
      : collections.filter((c) => c.department === deptFilter);

  const applyPresetSizes = (preset: 'apparel' | 'saree' | 'free') => {
    const existingIds = variants.map((v) => v.id).filter((id): id is string => Boolean(id));
    if (existingIds.length > 0) setRemovedVariantIds((prev) => Array.from(new Set([...prev, ...existingIds])));
    const list =
      preset === 'apparel'
        ? [...STANDARD_GARMENT_SIZES]
        : preset === 'saree'
          ? [...SAREE_SIZE_OPTIONS]
          : ['Free Size', 'Adjustable'];
    setVariants(
      list.map((s) => ({
        sku: '',
        size_label: s,
        price_major: '',
        stock_quantity: '0',
        unlimited_stock: false,
        is_active: true,
      })),
    );
  };

  const removeVariantAt = (idx: number) => {
    const target = variants[idx];
    if (target?.id) {
      setRemovedVariantIds((prev) => (prev.includes(target.id!) ? prev : [...prev, target.id!]));
    }
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const previewSkuForCategory = useCallback(async (cat: AdminCollectionRow, force = false) => {
    if (!force && (editingId || !skuAutoMode)) return;
    const reqId = ++skuRequestIdRef.current;
    const prefix = getSkuPrefixForCategory(cat);
    setSkuLoading(true);
    setSkuPreviewError('');
    try {
      const nextSku = await fetchNextSkuPreview(session, prefix);
      if (skuRequestIdRef.current !== reqId) return;
      setSku(nextSku);
      setSkuAutoMode(true);
      setSkuPreviewError('');
    } catch (err) {
      if (skuRequestIdRef.current !== reqId) return;
      const msg = err instanceof Error ? err.message : 'Could not preview next SKU.';
      setSkuPreviewError(msg);
      onNotify(msg, 'err');
    } finally {
      if (skuRequestIdRef.current === reqId) {
        setSkuLoading(false);
      }
    }
  }, [editingId, skuAutoMode, session, onNotify]);

  // Ensure an initially pre-selected category in Add New Product mode immediately populates SKU.
  useEffect(() => {
    if (!editorOpen || editingId || !selectedCategory || !skuAutoMode) return;
    if (sku.trim() || skuLoading || skuPreviewError) return;
    void previewSkuForCategory(selectedCategory);
  }, [editorOpen, editingId, selectedCategory, skuAutoMode, sku, skuLoading, skuPreviewError, previewSkuForCategory]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !collectionId) {
      onNotify('Product Name and Category are required.', 'err');
      return;
    }
    if (editingId && !sku.trim()) {
      onNotify('SKU / Reference is required when editing a product.', 'err');
      return;
    }
    const baseMinor = priceMajor.trim() ? Math.round(Number(priceMajor) * 100) : null;
    const saleMinor = salePriceMajor.trim() ? Math.round(Number(salePriceMajor) * 100) : null;
    if (baseMinor !== null && (!Number.isFinite(baseMinor) || baseMinor < 0)) {
      onNotify('Enter a valid non-negative price.', 'err');
      return;
    }
    if (saleMinor !== null && (!Number.isFinite(saleMinor) || saleMinor < 0)) {
      onNotify('Enter a valid non-negative sale price.', 'err');
      return;
    }
    if (baseMinor !== null && saleMinor !== null && saleMinor > baseMinor) {
      onNotify('Sale price cannot be higher than the regular price.', 'err');
      return;
    }

    const cleanVariants = variants.filter((v) => v.size_label.trim());
    const sizeSeen = new Set<string>();
    for (const v of cleanVariants) {
      const k = v.size_label.trim().toLowerCase();
      if (sizeSeen.has(k)) {
        onNotify(`Duplicate variant size "${v.size_label.trim()}" is not allowed.`, 'err');
        return;
      }
      sizeSeen.add(k);
    }

    setBusy(true);
    try {
      const skuPrefix = getSkuPrefixForCategory(selectedCategory);
      const useAutoAllocation = !editingId && (skuAutoMode || !sku.trim());
      let activeSku = sku.trim().toUpperCase();
      let saved: AdminProductRow | null = null;

      // Retry up to 5 times if two admins simultaneously allocate the same auto SKU.
      const maxAttempts = useAutoAllocation ? 5 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        if (useAutoAllocation) {
          activeSku = await allocateNextSku(session, skuPrefix);
          setSku(activeSku);
        }
        try {
          saved = await saveProductWithVariants(
            session,
            {
              id: editingId || undefined,
              reference_code: activeSku,
              slug: slug.trim() || slugifyProductName(name, activeSku),
              collection_id: collectionId,
              name: name.trim(),
              department,
              division: division || null,
              subcategory:
                subcategory.trim() ||
                getDefaultSubcategoryForCategory(selectedCategory, division) ||
                selectedCategory?.slug ||
                null,
              color_summary: formatColourSummary(selectedColours),
              colors: selectedColours,
              dress_length: dressLength || null,
              short_note: shortNote.trim(),
              description: description.trim(),
              craftsmanship_note: craftsmanshipNote.trim(),
              fabric_status: fabricStatus.trim() || 'Confirmed upon enquiry',
              embroidery_status: embroideryStatus.trim() || 'Confirmed upon enquiry',
              care_instructions: careInstructions.trim(),
              price_minor: baseMinor,
              sale_price_minor: saleMinor,
              currency_code: currencyCode,
              low_stock_threshold: Math.max(0, Math.floor(Number(lowStockThreshold) || 3)),
              track_inventory: trackInventory,
              sale_mode: saleMode,
              wholesale_min_qty:
                saleMode === 'wholesale' && wholesaleMinQty.trim()
                  ? Math.max(1, Math.floor(Number(wholesaleMinQty)))
                  : null,
              is_published: isPublished,
              is_featured: isFeatured,
              is_best_seller: isBestSeller,
            },
            cleanVariants.map(
              (v, idx): Omit<AdminVariantRow, 'product_id'> => ({
                id: v.id,
                sku: v.sku.trim() || undefined,
                size_label: v.size_label.trim(),
                price_minor: v.price_major.trim() ? Math.round(Number(v.price_major) * 100) : null,
                currency_code: currencyCode,
                stock_quantity: v.unlimited_stock ? null : Math.max(0, Math.floor(Number(v.stock_quantity) || 0)),
                sort_order: idx,
                is_active: v.is_active,
              }),
            ),
            removedVariantIds,
          );
          break;
        } catch (saveErr) {
          if (isDuplicateSkuError(saveErr)) {
            if (useAutoAllocation && attempt < maxAttempts) {
              continue;
            }
            throw new Error(
              `SKU "${activeSku}" already exists. Enter a unique SKU or click Regenerate.`,
            );
          }
          throw saveErr;
        }
      }
      if (!saved) {
        throw new Error('Could not assign a unique SKU after multiple attempts. Please try again.');
      }

      // Upload newly selected images securely to Cloudflare R2 via Workers
      if (pendingFiles.length > 0) {
        let uploaded = 0;
        const startSort = existingMedia.length;
        for (let i = 0; i < pendingFiles.length; i += 1) {
          const up = await uploadProductMediaFile(session, saved.id, pendingFiles[i], {
            altText: name.trim(),
            sortOrder: startSort + i,
          });
          if (up.ok) uploaded += 1;
          else onNotify(up.message, 'err');
        }
        if (uploaded > 0) onNotify(`Uploaded ${uploaded} image(s) to R2 storage.`, 'ok');
      }

      onNotify(editingId ? 'Product updated.' : 'Product created.', 'ok');
      setEditorOpen(false);
      await loadData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save product.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleMoveMedia = async (index: number, direction: -1 | 1) => {
    if (!editingId) return;
    const target = index + direction;
    if (target < 0 || target >= existingMedia.length) return;
    const next = [...existingMedia];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setMediaBusyId(moved.id);
    try {
      await reorderProductMedia(
        session,
        editingId,
        next.map((m) => m.id),
      );
      setExistingMedia(next.map((m, i) => ({ ...m, sort_order: i })));
      onNotify('Image order updated.', 'ok');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to reorder images.', 'err');
    } finally {
      setMediaBusyId(null);
    }
  };

  const handleReplaceMedia = async (oldMedia: AdminMediaRow, file: File | undefined) => {
    if (!editingId || !file) return;
    setMediaBusyId(oldMedia.id);
    try {
      const up = await uploadProductMediaFile(session, editingId, file, {
        altText: oldMedia.alt_text || name.trim(),
        caption: oldMedia.caption,
        isDetail: oldMedia.is_detail,
        sortOrder: oldMedia.sort_order,
        visibility: oldMedia.visibility,
      });
      if (!up.ok || !up.id) {
        onNotify(up.message || 'Replacement upload failed; original image preserved.', 'err');
        return;
      }
      await deleteProductMediaFile(session, oldMedia.id);
      const next = existingMedia.map((m) =>
        m.id === oldMedia.id
          ? {
              ...m,
              id: up.id!,
              r2_object_key: up.key || m.r2_object_key,
              content_type: file.type,
              byte_size: file.size,
            }
          : m,
      );
      setExistingMedia(next);
      try {
        await reorderProductMedia(
          session,
          editingId,
          next.map((m) => m.id),
        );
      } catch {
        onNotify('Image replaced in R2, but sort order changed in another session. Reloading product list.', 'ok');
        await loadData();
        return;
      }
      onNotify('Image replaced safely in R2.', 'ok');
      await loadData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Image replace failed.', 'err');
    } finally {
      setMediaBusyId(null);
    }
  };

  const handleSaveMediaMeta = async (m: AdminMediaRow) => {
    setMediaBusyId(m.id);
    try {
      await updateProductMediaMetadata(session, m.id, {
        alt_text: m.alt_text,
        caption: m.caption,
        is_detail: m.is_detail,
        visibility: m.visibility,
      });
      onNotify('Image details saved.', 'ok');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update image details.', 'err');
    } finally {
      setMediaBusyId(null);
    }
  };

  const handleCsvFileChange = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    const parsed = parseProductsCsv(text);
    setCsvPreviewCount(parsed.rows.length);
    setCsvErrors(parsed.errors);
  };

  const handleBulkCsvImport = async () => {
    const parsed = parseProductsCsv(csvText);
    setCsvErrors(parsed.errors);
    if (parsed.rows.length === 0) {
      onNotify('No valid CSV rows to import.', 'err');
      return;
    }
    setBusy(true);
    let okCount = 0;
    const failMsgs: string[] = [];
    for (const row of parsed.rows) {
      const matchedCol = collections.find((c) => c.slug === row.collectionSlug);
      if (!matchedCol) {
        failMsgs.push(`${row.sku}: unknown collection_slug "${row.collectionSlug}".`);
        continue;
      }
      try {
        await saveProductWithVariants(
          session,
          {
            reference_code: row.sku.toUpperCase(),
            slug: slugifyProductName(row.name, row.sku),
            collection_id: matchedCol.id,
            name: row.name,
            department: row.department,
            division: row.division || null,
            subcategory: row.subcategory || null,
            color_summary: row.colorSummary,
            short_note: row.shortNote,
            description: row.description,
            price_minor: Math.round(row.priceInr * 100),
            sale_price_minor: row.salePriceInr !== null ? Math.round(row.salePriceInr * 100) : null,
            currency_code: 'INR',
            sale_mode: row.saleMode,
            track_inventory: row.saleMode === 'standard',
            is_published: row.published,
          },
          row.sizes.map((size, idx) => ({
            size_label: size,
            price_minor: null,
            currency_code: 'INR',
            stock_quantity: row.stockPerSize,
            sort_order: idx,
            is_active: true,
          })),
        );
        okCount += 1;
      } catch (err) {
        failMsgs.push(`${row.sku}: ${err instanceof Error ? err.message : 'failed'}`);
      }
    }
    setBusy(false);
    if (okCount > 0) onNotify(`Imported ${okCount} product(s) successfully.`, 'ok');
    if (failMsgs.length > 0) setCsvErrors((prev) => [...prev, ...failMsgs]);
    if (failMsgs.length === 0) {
      setCsvOpen(false);
      setCsvText('');
    }
    await loadData();
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
            <input
              className="field-input"
              style={{ paddingLeft: 32, minHeight: 38, width: 220 }}
              placeholder="Search name, SKU, colour..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="field-select"
            style={{ minHeight: 38, width: 165 }}
            value={deptFilter}
            onChange={(e) => {
              const nextDept = e.target.value;
              setDeptFilter(nextDept);
              setCategoryFilter('all');
              setPage(1);
            }}
          >
            <option value="all">All Departments</option>
            <option value="clothing">Women’s Fashion</option>
            <option value="jewellery">Jewellery</option>
            <option value="accessories">Accessories</option>
          </select>
          <select
            className="field-select"
            style={{ minHeight: 38, width: 175 }}
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All Categories</option>
            {toolbarCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <select
            className="field-select"
            style={{ minHeight: 38, width: 135 }}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as typeof statusFilter); setPage(1); }}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" style={{ minHeight: 38 }} onClick={() => setCsvOpen(true)}>
            <Upload size={14} /> Bulk CSV Upload
          </button>
          <button type="button" className="btn btn-primary" style={{ minHeight: 38 }} onClick={openCreate}>
            <Plus size={14} /> Add Product
          </button>
        </div>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product / SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>Loading products from Supabase…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>No products match this filter yet. Click “Add Product” or “Bulk CSV Upload”.</td></tr>
              ) : (
                rows.map((p) => {
                  const activeVars = (p.product_variants || []).filter((v) => v.is_active !== false);
                  const hasUnlimited = p.track_inventory === false || activeVars.some((v) => v.stock_quantity === null);
                  const totalStock = activeVars.reduce(
                    (s, v) => s + (typeof v.stock_quantity === 'number' ? v.stock_quantity : 0),
                    0,
                  );
                  const low = !hasUnlimited && totalStock > 0 && totalStock <= (p.low_stock_threshold || 3);
                  const firstMedia = (p.product_media || []).slice().sort((a, b) => a.sort_order - b.sort_order)[0];
                  const thumbUrl = firstMedia ? getPublicMediaUrl(firstMedia.r2_object_key) : null;
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          {thumbUrl && (
                            <img
                              src={thumbUrl}
                              alt={firstMedia?.alt_text || p.name}
                              style={{ width: 42, height: 50, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--cream-deep)', flexShrink: 0 }}
                            />
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--espresso)' }}>{p.name}</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--umber)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                              <span>{p.reference_code} · {activeVars.length || p.sizes.length} sizes · {(p.product_media || []).length} img</span>
                              {p.color_summary && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <span>·</span>
                                  {Array.isArray(p.colors) && p.colors.slice(0, 4).map((c) => (
                                    <span
                                      key={`${p.id}-${c.name}`}
                                      className="colour-dot"
                                      style={{
                                        width: 10,
                                        height: 10,
                                        background: isMulticolourSwatch(c) ? MULTICOLOUR_GRADIENT : c.hex,
                                      }}
                                      title={c.name}
                                    />
                                  ))}
                                  <span>{p.color_summary}</span>
                                </span>
                              )}
                              {p.is_best_seller ? <span>· ★ Best Seller</span> : null}
                              {p.is_featured ? <span>· Featured</span> : null}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{p.collections?.title || formatDepartmentLabel(p.department)}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>
                          {formatDepartmentLabel(p.department)}
                          {p.division ? ` · ${formatDivisionLabel(p.division)}` : ''}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{formatPriceMinor(p.price_minor, p.currency_code) || '—'}</div>
                        {p.sale_price_minor !== null && (
                          <div style={{ fontSize: '0.68rem', color: 'var(--success)' }}>
                            Sale: {formatPriceMinor(p.sale_price_minor, p.currency_code)}
                          </div>
                        )}
                      </td>
                      <td>
                        {hasUnlimited ? (
                          <span className="admin-badge admin-badge--muted">Unlimited / Untracked</span>
                        ) : (
                          <span className={`admin-badge ${totalStock === 0 ? 'admin-badge--red' : low ? 'admin-badge--gold' : 'admin-badge--green'}`}>
                            {totalStock === 0 ? 'Out of stock' : `${totalStock} pcs`}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`admin-badge ${p.is_archived ? 'admin-badge--muted' : p.is_published ? 'admin-badge--green' : 'admin-badge--gold'}`}>
                          {p.is_archived ? 'Archived' : p.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button type="button" className="admin-btn-sm" onClick={() => openEdit(p)} title="Edit"><Edit2 size={12} /></button>
                          <button type="button" className="admin-btn-sm" onClick={() => openEdit(p, true)} title="Duplicate"><Copy size={12} /></button>
                          {!p.is_archived && (
                            <button
                              type="button"
                              className="admin-btn-sm"
                              title={p.is_published ? 'Unpublish' : 'Publish'}
                              onClick={async () => {
                                try {
                                  await updateProductFlags(
                                    session,
                                    p.id,
                                    { is_published: !p.is_published },
                                    p.is_published ? 'product.unpublished' : 'product.published',
                                  );
                                  onNotify(p.is_published ? 'Unpublished.' : 'Published to storefront.', 'ok');
                                  await loadData();
                                } catch (err) {
                                  onNotify(err instanceof Error ? err.message : 'Status update failed.', 'err');
                                }
                              }}
                            >
                              {p.is_published ? <EyeOff size={12} /> : <Eye size={12} />}
                            </button>
                          )}
                          <button
                            type="button"
                            className="admin-btn-sm"
                            title={p.is_archived ? 'Restore' : 'Archive'}
                            onClick={async () => {
                              try {
                                await updateProductFlags(
                                  session,
                                  p.id,
                                  { is_archived: !p.is_archived },
                                  p.is_archived ? 'product.restored' : 'product.archived',
                                );
                                onNotify(p.is_archived ? 'Restored as draft.' : 'Archived.', 'ok');
                                await loadData();
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Archive toggle failed.', 'err');
                              }
                            }}
                          >
                            <Archive size={12} />
                          </button>
                          <button
                            type="button"
                            className="admin-btn-sm admin-btn-sm--danger"
                            title="Delete permanently"
                            onClick={async () => {
                              if (!window.confirm(`Permanently delete ${p.name} (${p.reference_code})?`)) return;
                              try {
                                await deleteProductPermanently(session, p.id, p.reference_code);
                                onNotify('Product deleted.', 'ok');
                                await loadData();
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Delete failed.', 'err');
                              }
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', fontSize: '0.76rem', color: 'var(--umber)', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span>Showing {rows.length} of {total} products (Page {page} / {totalPages})</span>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="admin-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
            <button type="button" className="admin-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {editorOpen && (
        <div className="drawer-backdrop" style={{ alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setEditorOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="admin-card"
            style={{ width: 'min(900px, 100%)', maxHeight: '92vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="heading-md">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" onClick={() => setEditorOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.8rem' }}>
              <label className="field-group"><span className="field-label">Product Name *</span><input className="field-input" required value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="field-group">
                <span className="field-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                  <span>
                    SKU / Reference *
                    {!editingId && sku.trim() && (
                      <span className={`desc-status-badge ${skuAutoMode ? 'desc-status-badge--suggested' : 'desc-status-badge--custom'}`}>
                        {skuAutoMode ? 'Auto' : 'Manual'}
                      </span>
                    )}
                  </span>
                  {!editingId && selectedCategory && (
                    <button
                      type="button"
                      className="admin-btn-sm"
                      style={{ minHeight: 22, padding: '0.1rem 0.4rem', fontSize: '0.58rem' }}
                      disabled={skuLoading}
                      onClick={() => void previewSkuForCategory(selectedCategory, true)}
                      title="Generate next available SKU for selected category"
                    >
                      <RefreshCw size={10} /> {skuLoading ? '…' : 'Auto SKU'}
                    </button>
                  )}
                </span>
                <input
                  className="field-input"
                  required={Boolean(editingId) || !skuAutoMode}
                  value={sku}
                  placeholder={
                    editingId
                      ? ''
                      : skuLoading && selectedCategory
                        ? `Generating RUH-${getSkuPrefixForCategory(selectedCategory)}-…`
                        : 'Select category to auto-generate'
                  }
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setSku(nextVal);
                    setSkuPreviewError('');
                    if (!editingId) {
                      setSkuAutoMode(nextVal.trim() === '');
                    }
                  }}
                />
                {!editingId && skuPreviewError && selectedCategory && (
                  <span style={{ fontSize: '0.66rem', color: 'var(--error)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span>{skuPreviewError}</span>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      style={{ minHeight: 20, padding: '0.05rem 0.35rem', fontSize: '0.58rem' }}
                      onClick={() => void previewSkuForCategory(selectedCategory, true)}
                    >
                      Retry
                    </button>
                  </span>
                )}
              </label>
              <label className="field-group"><span className="field-label">URL Slug (auto if blank)</span><input className="field-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated-from-name" /></label>
              <label className="field-group"><span className="field-label">Department *</span>
                <select className="field-select" value={department} onChange={(e) => handleDepartmentChange(e.target.value as typeof department)}>
                  <option value="clothing">Women’s Fashion</option>
                  <option value="jewellery">Jewellery</option>
                  <option value="accessories">Accessories</option>
                </select>
              </label>
              <label className="field-group"><span className="field-label">Range / Division</span>
                <select className="field-select" value={division} onChange={(e) => handleDivisionChange(e.target.value as typeof division)}>
                  <option value="signature">Premium</option>
                  <option value="everyday">Regular</option>
                  <option value="">All / None</option>
                </select>
              </label>
              <label className="field-group"><span className="field-label">Category *</span>
                <select
                  className="field-select"
                  required
                  value={collectionId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setCollectionId(nextId);
                    const picked = collections.find((c) => c.id === nextId);
                    if (picked) {
                      if (editingId && picked.id === originalCollectionId && originalSubcategory) {
                        setSubcategory(originalSubcategory);
                      } else {
                        setSubcategory(getDefaultSubcategoryForCategory(picked, division));
                      }
                      applyDescriptionTemplate(picked.slug);
                      if (!editingId) {
                        void previewSkuForCategory(picked);
                      }
                    } else {
                      setSubcategory('');
                      if (!editingId && skuAutoMode) {
                        setSku('');
                      }
                    }
                  }}
                >
                  <option value="">
                    {compatibleCategories.length === 0
                      ? 'No matching categories available'
                      : 'Select a category…'}
                  </option>
                  {compatibleCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}{!c.is_active ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
                {compatibleCategories.length === 0 && (
                  <span style={{ fontSize: '0.68rem', color: 'var(--wine)' }}>
                    No active categories for {formatDepartmentLabel(department)}
                    {division ? ` (${formatDivisionLabel(division)})` : ''}.{' '}
                    <Link
                      to="/admin/website"
                      onClick={() => setEditorOpen(false)}
                      style={{ color: 'var(--espresso)', textDecoration: 'underline' }}
                    >
                      Create category →
                    </Link>
                  </span>
                )}
              </label>
              <label className="field-group">
                <span className="field-label">Subcategory</span>
                <select
                  className="field-select"
                  value={subcategoryOptions.some((o) => o.slug === subcategory) ? subcategory : ''}
                  disabled={!selectedCategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                >
                  {!selectedCategory ? (
                    <option value="">Select a category first…</option>
                  ) : (
                    subcategoryOptions.map((opt) => (
                      <option key={opt.slug} value={opt.slug}>
                        {opt.label}
                      </option>
                    ))
                  )}
                </select>
                {selectedCategory && (
                  <span style={{ fontSize: '0.64rem', color: 'var(--umber)' }}>
                    Database slug:{' '}
                    <code style={{ fontSize: '0.64rem' }}>
                      {subcategory || getDefaultSubcategoryForCategory(selectedCategory, division)}
                    </code>
                  </span>
                )}
              </label>
              <div className="field-group" style={{ gridColumn: 'span 1' }}>
                <span className="field-label">Colour(s)</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ minHeight: 38, justifyContent: 'center', fontSize: '0.72rem', gap: '0.4rem' }}
                    onClick={() => setColourModalOpen(true)}
                  >
                    <Palette size={14} />
                    {selectedColours.length > 0
                      ? `Select Colours (${selectedColours.length})`
                      : 'Select Colours'}
                  </button>
                  {selectedColours.length > 0 && (
                    <div className="colour-chip-list">
                      {selectedColours.map((c) => (
                        <span key={c.name} className="colour-selected-chip">
                          <span
                            className="colour-dot"
                            style={{
                              background: isMulticolourSwatch(c) ? MULTICOLOUR_GRADIENT : c.hex,
                            }}
                          />
                          <span>{c.name}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${c.name}`}
                            className="colour-selected-chip__x"
                            onClick={() =>
                              setSelectedColours((prev) =>
                                prev.filter((item) => item.name.toLowerCase() !== c.name.toLowerCase()),
                              )
                            }
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <label className="field-group"><span className="field-label">Currency</span>
                <select className="field-select" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)}>
                  {SUPPORTED_CURRENCIES.map((cur) => <option key={cur} value={cur}>{cur}</option>)}
                </select>
              </label>
              <label className="field-group"><span className="field-label">Price ({currencyCode})</span><input className="field-input" type="number" step="0.01" min="0" value={priceMajor} onChange={(e) => setPriceMajor(e.target.value)} /></label>
              <label className="field-group"><span className="field-label">Sale Price ({currencyCode})</span><input className="field-input" type="number" step="0.01" min="0" value={salePriceMajor} onChange={(e) => setSalePriceMajor(e.target.value)} /></label>
              <label className="field-group"><span className="field-label">Sale Mode</span>
                <select className="field-select" value={saleMode} onChange={(e) => setSaleMode(e.target.value as typeof saleMode)}>
                  <option value="standard">Standard Online Order</option>
                  <option value="custom_made">Custom Made (WhatsApp)</option>
                  <option value="wholesale">Wholesale (WhatsApp)</option>
                  <option value="enquiry_only">Enquiry Only</option>
                </select>
              </label>
              {saleMode === 'wholesale' && (
                <label className="field-group"><span className="field-label">Wholesale Min Qty</span><input className="field-input" type="number" min="1" value={wholesaleMinQty} onChange={(e) => setWholesaleMinQty(e.target.value)} /></label>
              )}
              <label className="field-group"><span className="field-label">Low Stock Alert At</span><input className="field-input" type="number" min="0" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} /></label>
              {shouldShowDressLength(department) && (
                <label className="field-group"><span className="field-label">Dress Length (optional)</span>
                  <select className="field-select" value={dressLength} onChange={(e) => setDressLength(e.target.value as typeof dressLength)}>
                    <option value="">Not applicable</option>
                    <option value="short">Short</option>
                    <option value="knee-length">Knee-Length</option>
                    <option value="midi">Midi</option>
                    <option value="long">Long</option>
                  </select>
                </label>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
              <label className="field-group">
                <span className="field-label">{department === 'clothing' ? 'Fabric' : 'Material'}</span>
                <input className="field-input" value={fabricStatus} onChange={(e) => setFabricStatus(e.target.value)} />
              </label>
              <label className="field-group">
                <span className="field-label">{department === 'clothing' ? 'Embroidery' : 'Finish / Craft'}</span>
                <input className="field-input" value={embroideryStatus} onChange={(e) => setEmbroideryStatus(e.target.value)} />
              </label>
            </div>

            <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <span className="field-label" style={{ margin: 0 }}>Product Descriptions &amp; Details</span>
                  <div style={{ fontSize: '0.68rem', color: 'var(--umber)', marginTop: 2 }}>
                    {appliedTemplateSlug
                      ? 'Auto-filled from selected category. Every field remains editable.'
                      : 'Select a category to suggest tailored luxury copy, or customize freely.'}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-btn-sm"
                  onClick={handleRestoreSuggestedDescriptions}
                  disabled={!collectionId}
                  title="Restore category-specific suggested content"
                >
                  <RotateCcw size={12} /> Restore Suggested Content
                </button>
              </div>

              <label className="field-group">
                <span className="field-label">
                  Short Note
                  {shortNote.trim() && (
                    <span className={`desc-status-badge ${descEdited.shortNote ? 'desc-status-badge--custom' : 'desc-status-badge--suggested'}`}>
                      {descEdited.shortNote ? 'Customized' : 'Suggested'}
                    </span>
                  )}
                </span>
                <input
                  className="field-input"
                  value={shortNote}
                  onChange={(e) => {
                    setShortNote(e.target.value);
                    setDescEdited((prev) => ({ ...prev, shortNote: true }));
                  }}
                />
              </label>

              <label className="field-group">
                <span className="field-label">
                  Full Description
                  {description.trim() && (
                    <span className={`desc-status-badge ${descEdited.description ? 'desc-status-badge--custom' : 'desc-status-badge--suggested'}`}>
                      {descEdited.description ? 'Customized' : 'Suggested'}
                    </span>
                  )}
                </span>
                <textarea
                  className="field-input"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setDescEdited((prev) => ({ ...prev, description: true }));
                  }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
                <label className="field-group">
                  <span className="field-label">
                    Craftsmanship Note
                    {craftsmanshipNote.trim() && (
                      <span className={`desc-status-badge ${descEdited.craftsmanshipNote ? 'desc-status-badge--custom' : 'desc-status-badge--suggested'}`}>
                        {descEdited.craftsmanshipNote ? 'Customized' : 'Suggested'}
                      </span>
                    )}
                  </span>
                  <textarea
                    className="field-input"
                    rows={2}
                    value={craftsmanshipNote}
                    onChange={(e) => {
                      setCraftsmanshipNote(e.target.value);
                      setDescEdited((prev) => ({ ...prev, craftsmanshipNote: true }));
                    }}
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">
                    Care Instructions
                    {careInstructions.trim() && (
                      <span className={`desc-status-badge ${descEdited.careInstructions ? 'desc-status-badge--custom' : 'desc-status-badge--suggested'}`}>
                        {descEdited.careInstructions ? 'Customized' : 'Suggested'}
                      </span>
                    )}
                  </span>
                  <textarea
                    className="field-input"
                    rows={2}
                    value={careInstructions}
                    onChange={(e) => {
                      setCareInstructions(e.target.value);
                      setDescEdited((prev) => ({ ...prev, careInstructions: true }));
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Flags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.78rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} /> Published on Storefront</label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><input type="checkbox" checked={trackInventory} onChange={(e) => setTrackInventory(e.target.checked)} /> Track Inventory</label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Featured</label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} /> Best Seller</label>
            </div>

            {/* Per-Size Variants & Stock */}
            <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="field-label">Variants (Size, SKU, Price Override, Stock / Unlimited)</span>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button type="button" className="admin-btn-sm" onClick={() => applyPresetSizes('apparel')}>Preset: XS–5XL</button>
                  <button type="button" className="admin-btn-sm" onClick={() => applyPresetSizes('saree')}>Preset: Saree</button>
                  <button type="button" className="admin-btn-sm" onClick={() => applyPresetSizes('free')}>Preset: Free Size</button>
                  <button
                    type="button"
                    className="admin-btn-sm"
                    onClick={() =>
                      setVariants((v) => [
                        ...v,
                        { sku: '', size_label: '', price_major: '', stock_quantity: '0', unlimited_stock: false, is_active: true },
                      ])
                    }
                  >
                    + Variant
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {variants.map((v, idx) => (
                  <div key={v.id || `new-${idx}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 1fr) minmax(110px, 1.1fr) 86px 76px auto auto auto', gap: '0.35rem', alignItems: 'center' }}>
                    <input className="field-input" style={{ minHeight: 34, fontSize: '0.72rem' }} placeholder="Size" value={v.size_label} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, size_label: e.target.value } : x)))} />
                    <input className="field-input" style={{ minHeight: 34, fontSize: '0.72rem' }} placeholder="Variant SKU" value={v.sku} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x)))} />
                    <input className="field-input" style={{ minHeight: 34, fontSize: '0.72rem' }} placeholder={`Price`} type="number" step="0.01" min="0" value={v.price_major} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, price_major: e.target.value } : x)))} />
                    <input className="field-input" style={{ minHeight: 34, fontSize: '0.72rem' }} placeholder="Qty" type="number" min="0" disabled={v.unlimited_stock} value={v.unlimited_stock ? '' : v.stock_quantity} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, stock_quantity: e.target.value } : x)))} />
                    <label style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={v.unlimited_stock} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, unlimited_stock: e.target.checked } : x)))} /> ∞
                    </label>
                    <label style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={v.is_active} onChange={(e) => setVariants((prev) => prev.map((x, i) => (i === idx ? { ...x, is_active: e.target.checked } : x)))} /> On
                    </label>
                    <button type="button" className="admin-btn-sm admin-btn-sm--danger" onClick={() => removeVariantAt(idx)} aria-label="Remove variant"><X size={11} /></button>
                  </div>
                ))}
              </div>
            </div>

            {/* Multiple Image Upload, Reorder, Replace, Metadata & Delete (R2 via Workers) */}
            <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <span className="field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <ImagePlus size={14} /> Product Images (Cloudflare R2)
              </span>
              {!isMediaUploadConfigured() && (
                <p style={{ fontSize: '0.7rem', color: 'var(--umber)', margin: 0 }}>
                  Set <code>VITE_API_BASE_URL</code> to your deployed Cloudflare Worker to enable R2 image upload, replacement, and deletion.
                  {!isMediaPreviewConfigured() && ' Set VITE_MEDIA_PUBLIC_BASE_URL to render R2 thumbnails.'}
                </p>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setPendingFiles(Array.from(e.target.files || []))}
              />
              {pendingFiles.length > 0 && (
                <p style={{ fontSize: '0.7rem', color: 'var(--success)', margin: 0 }}>
                  {pendingFiles.length} image(s) queued to upload on save.
                </p>
              )}
              {existingMedia.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {existingMedia.map((m, idx) => {
                    const url = getPublicMediaUrl(m.r2_object_key);
                    const rowBusy = mediaBusyId === m.id;
                    return (
                      <div key={m.id} style={{ border: '1px solid var(--cream-deep)', borderRadius: 6, padding: '0.55rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                        {url ? (
                          <img src={url} alt={m.alt_text || 'Product'} style={{ width: 52, height: 64, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--cream-deep)' }} />
                        ) : (
                          <div style={{ width: 52, height: 64, borderRadius: 4, background: 'var(--cream)', display: 'grid', placeItems: 'center', fontSize: '0.6rem', color: 'var(--umber)' }}>
                            #{idx + 1}
                          </div>
                        )}
                        <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          <div style={{ fontSize: '0.66rem', color: 'var(--umber)' }}>
                            {m.r2_object_key.split('/').pop()} · {(m.byte_size / 1024).toFixed(0)} KB · {m.visibility}
                          </div>
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <input
                              className="field-input"
                              style={{ minHeight: 30, fontSize: '0.7rem', flex: 1, minWidth: 140 }}
                              placeholder="Alt text"
                              value={m.alt_text}
                              onChange={(e) =>
                                setExistingMedia((prev) =>
                                  prev.map((x) => (x.id === m.id ? { ...x, alt_text: e.target.value } : x)),
                                )
                              }
                            />
                            <label style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <input
                                type="checkbox"
                                checked={m.is_detail}
                                onChange={(e) =>
                                  setExistingMedia((prev) =>
                                    prev.map((x) => (x.id === m.id ? { ...x, is_detail: e.target.checked } : x)),
                                  )
                                }
                              /> Detail shot
                            </label>
                            <button type="button" className="admin-btn-sm" disabled={rowBusy} onClick={() => void handleSaveMediaMeta(m)}>Save Info</button>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          <button type="button" className="admin-btn-sm" disabled={rowBusy || idx === 0} onClick={() => void handleMoveMedia(idx, -1)} title="Move up"><ArrowUp size={12} /></button>
                          <button type="button" className="admin-btn-sm" disabled={rowBusy || idx === existingMedia.length - 1} onClick={() => void handleMoveMedia(idx, 1)} title="Move down"><ArrowDown size={12} /></button>
                          <label className="admin-btn-sm" style={{ cursor: rowBusy ? 'not-allowed' : 'pointer' }} title="Replace image">
                            <RefreshCw size={12} /> Replace
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              style={{ display: 'none' }}
                              disabled={rowBusy || !isMediaUploadConfigured()}
                              onChange={(e) => void handleReplaceMedia(m, e.target.files?.[0])}
                            />
                          </label>
                          <button
                            type="button"
                            className="admin-btn-sm admin-btn-sm--danger"
                            disabled={rowBusy}
                            onClick={async () => {
                              if (!window.confirm('Delete this image from R2 and Supabase?')) return;
                              setMediaBusyId(m.id);
                              try {
                                await deleteProductMediaFile(session, m.id);
                                setExistingMedia((prev) => prev.filter((x) => x.id !== m.id));
                                onNotify('Image deleted from R2.', 'ok');
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Failed to delete image.', 'err');
                              } finally {
                                setMediaBusyId(null);
                              }
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditorOpen(false)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save Product'}</button>
            </div>
          </form>
        </div>
      )}

      <ColourPaletteModal
        open={colourModalOpen}
        selected={selectedColours}
        customColours={customColours}
        onClose={() => setColourModalOpen(false)}
        onChangeSelected={setSelectedColours}
        onAddCustomColour={handleAddCustomColour}
      />

      {/* Bulk CSV Upload Modal */}
      {csvOpen && (
        <div className="drawer-backdrop" style={{ alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setCsvOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="admin-card" style={{ width: 'min(680px, 100%)', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="heading-md">Bulk CSV Product Upload</h2>
              <button type="button" onClick={() => setCsvOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--umber)', margin: 0 }}>
              Upload 5, 10, 50+ products in one batch. Download the template CSV, fill in your products, and select the file below.
            </p>
            <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start', minHeight: 36 }} onClick={downloadCsvTemplate}>
              <Download size={14} /> Download CSV Template
            </button>
            <input type="file" accept=".csv,text/csv" onChange={(e) => void handleCsvFileChange(e.target.files?.[0])} />
            <textarea
              className="field-input"
              rows={6}
              placeholder="Or paste CSV rows here..."
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                const parsed = parseProductsCsv(e.target.value);
                setCsvPreviewCount(parsed.rows.length);
                setCsvErrors(parsed.errors);
              }}
            />
            {csvPreviewCount !== null && (
              <p style={{ fontSize: '0.76rem', color: 'var(--success)', margin: 0 }}>
                Ready to import <strong>{csvPreviewCount}</strong> valid product(s).
              </p>
            )}
            {csvErrors.length > 0 && (
              <div className="admin-toast admin-toast--err" style={{ maxHeight: 140, overflowY: 'auto' }}>
                {csvErrors.map((err, i) => <div key={i}>{err}</div>)}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setCsvOpen(false)}>Close</button>
              <button type="button" disabled={busy || !csvPreviewCount} className="btn btn-primary" onClick={() => void handleBulkCsvImport()}>
                {busy ? 'Importing…' : 'Import Products'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
