'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { useUserContext } from '@/contexts/UserContext'
import { useCanAccess } from '@/hooks/usePermissions'
import { useDropzone } from 'react-dropzone'
import { 
  LayoutGrid, List, Upload, File, Image, Video, FileText, 
  Download, Eye, Copy, MoreVertical, X, ChevronRight, History, Trash2, Edit3 
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import type { Asset, AssetCategory, Profile } from '@/types'

const CATEGORY_COLORS: Record<AssetCategory, string> = {
  script: 'bg-blue-600',
  footage: 'bg-purple-600',
  thumbnail: 'bg-pink-600',
  caption: 'bg-teal-600',
  export: 'bg-green-600',
  other: 'bg-gray-600',
}

const CATEGORY_ICONS: Record<AssetCategory, any> = {
  script: FileText,
  footage: Video,
  thumbnail: Image,
  caption: FileText,
  export: Video,
  other: File,
}

interface AssetsTabProps {
  contentId: string
}

export default function AssetsTab({ contentId }: AssetsTabProps) {
  const { profile } = useUserContext()
  const canWriteAssets = useCanAccess('assets', 'write')
  const supabase = createClient()

  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [activeCategory, setActiveCategory] = useState<AssetCategory>('footage')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null)
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [renameModalOpen, setRenameModalOpen] = useState(false)
  const [newFileName, setNewFileName] = useState('')

  // Fetch assets
  useEffect(() => {
    async function fetchAssets() {
      try {
        const { data, error } = await supabase
          .from('assets')
          .select('*')
          .eq('content_id', contentId)
          .order('created_at', { ascending: false })

        if (error) throw error
        setAssets(data || [])
      } catch (err) {
        console.error('Error fetching assets:', err)
      } finally {
        setLoading(false)
      }
    }

    if (contentId) {
      fetchAssets()
    }
  }, [contentId, supabase])

  // Filter assets by category
  const filteredAssets = assets.filter(asset => asset.category === activeCategory)

  // Auto-detect category from MIME type
  const detectCategory = (file: File): AssetCategory => {
    const type = file.type
    if (type.startsWith('video/')) return 'footage'
    if (type.startsWith('image/')) return 'thumbnail'
    if (type === 'application/pdf' || type.includes('document')) return 'script'
    if (type.includes('text')) return 'caption'
    return 'other'
  }

  // Get next version
  const getNextVersion = async (fileName: string, category: AssetCategory): Promise<number> => {
    const { data } = await supabase
      .from('assets')
      .select('version')
      .eq('content_id', contentId)
      .eq('category', category)
      .eq('file_name', fileName)
      .order('version', { ascending: false })
      .limit(1)

    if (!data || data.length === 0) return 1
    return (data[0].version || 0) + 1
  }

  // Handle file upload
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!canWriteAssets) {
      toast.error('You do not have permission to upload assets')
      return
    }

    setUploading(true)

    for (const file of acceptedFiles) {
      const category = detectCategory(file)
      const version = await getNextVersion(file.name, category)
      const filePath = `assets/${contentId}/${category}/v${version}/${file.name}`

      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))

      try {
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('assets')
          .upload(filePath, file, {
            upsert: false,
          })

        if (uploadError) throw uploadError

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('assets')
          .getPublicUrl(filePath)

        // Insert asset record
        const { error: dbError } = await supabase.from('assets').insert({
          content_id: contentId,
          file_name: file.name,
          file_type: file.type,
          file_url: publicUrl,
          file_size: file.size,
          version,
          category,
          uploaded_by: profile?.id,
        })

        if (dbError) throw dbError

        toast.success(`${file.name} uploaded successfully`)
      } catch (err) {
        console.error('Upload error:', err)
        toast.error(`Failed to upload ${file.name}`)
      } finally {
        setUploadProgress(prev => {
          const newProgress = { ...prev }
          delete newProgress[file.name]
          return newProgress
        })
      }
    }

    // Refresh assets
    const { data } = await supabase.from('assets').select('*').eq('content_id', contentId).order('created_at', { ascending: false })
    setAssets(data || [])
    setUploading(false)
  }, [contentId, supabase, profile, canWriteAssets])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop })

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  // Get initials
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  // Download asset
  const handleDownload = async (asset: Asset) => {
    try {
      const { data, error } = await supabase.storage.from('assets').download(asset.file_url.split('/').slice(-3).join('/'))
      if (error) throw error

      const url = URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = asset.file_name
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error('Failed to download asset')
    }
  }

  // Copy link
  const handleCopyLink = (asset: Asset) => {
    navigator.clipboard.writeText(asset.file_url)
    toast.success('Link copied to clipboard')
  }

  // Delete asset
  const handleDelete = async (asset: Asset) => {
    try {
      const filePath = asset.file_url.split('/').slice(-3).join('/')
      const { error: storageError } = await supabase.storage.from('assets').remove([filePath])
      if (storageError) throw storageError

      const { error: dbError } = await supabase.from('assets').delete().eq('id', asset.id)
      if (dbError) throw dbError

      toast.success('Asset deleted')
      setAssets(assets.filter(a => a.id !== asset.id))
    } catch (err) {
      toast.error('Failed to delete asset')
    }
  }

  // Rename asset
  const handleRename = async () => {
    if (!selectedAsset) return
    try {
      const { error } = await supabase.from('assets').update({ file_name: newFileName }).eq('id', selectedAsset.id)
      if (error) throw error

      toast.success('Asset renamed')
      setAssets(assets.map(a => a.id === selectedAsset.id ? { ...a, file_name: newFileName } : a))
      setRenameModalOpen(false)
      setSelectedAsset(null)
      setNewFileName('')
    } catch (err) {
      toast.error('Failed to rename asset')
    }
  }

  // Get file icon
  const getFileIcon = (asset: Asset) => {
    const Icon = CATEGORY_ICONS[asset.category] || File
    return <Icon className="w-8 h-8 text-gray-400" />
  }

  if (loading) {
    return <div className="text-center text-gray-400 py-8">Loading assets...</div>
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['script', 'footage', 'thumbnail', 'caption', 'export', 'other'] as AssetCategory[]).map(cat => (
            <Button
              key={cat}
              variant={activeCategory === cat ? 'default' : 'ghost'}
              onClick={() => setActiveCategory(cat)}
              className={activeCategory === cat ? 'bg-[#7C3AED]' : ''}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'grid' ? 'default' : 'ghost'}
            onClick={() => setView('grid')}
            className={view === 'grid' ? 'bg-[#7C3AED]' : ''}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant={view === 'list' ? 'default' : 'ghost'}
            onClick={() => setView('list')}
            className={view === 'list' ? 'bg-[#7C3AED]' : ''}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Upload Zone */}
      {canWriteAssets && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-[#7C3AED] bg-[#7C3AED]/10' : 'border-[#2A2A2A] hover:border-[#7C3AED]'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-300 mb-2">
            {isDragActive ? 'Drop files here' : 'Drop files here or click to upload'}
          </p>
          <p className="text-sm text-gray-500">Accepts all file types</p>
        </div>
      )}

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="space-y-2">
          {Object.entries(uploadProgress).map(([fileName, progress]) => (
            <div key={fileName} className="flex items-center gap-3 p-3 bg-[#1C1C1C] rounded-lg">
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{fileName}</span>
                  <span className="text-gray-400">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-[#2A2A2A] rounded-full h-2">
                  <div
                    className="bg-[#7C3AED] h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assets Grid/List */}
      {view === 'grid' ? (
        <div className="grid grid-cols-3 gap-4">
          {filteredAssets.map(asset => (
            <Card key={asset.id} className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg overflow-hidden hover:border-[#7C3AED] transition-colors">
              <div className="aspect-video bg-[#111111] flex items-center justify-center">
                {asset.file_type?.startsWith('image/') ? (
                  <img src={asset.file_url} alt={asset.file_name} className="w-full h-full object-cover" />
                ) : asset.file_type?.startsWith('video/') ? (
                  <video src={asset.file_url} className="w-full h-full object-cover" />
                ) : (
                  getFileIcon(asset)
                )}
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-medium text-white truncate flex-1">{asset.file_name}</p>
                  <Badge className="text-xs ml-2">v{asset.version}</Badge>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`text-xs ${CATEGORY_COLORS[asset.category]}`}>
                    {asset.category}
                  </Badge>
                  <span className="text-xs text-gray-400">{formatFileSize(asset.file_size || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="w-6 h-6 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-xs">
                    {getInitials(profile?.full_name || 'U')}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleDownload(asset)}>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPreviewAsset(asset)}>
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleCopyLink(asset)}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Link
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setSelectedAsset(asset)
                        setNewFileName(asset.file_name)
                        setRenameModalOpen(true)
                      }}>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        setSelectedAsset(asset)
                        setVersionHistoryOpen(true)
                      }}>
                        <History className="w-4 h-4 mr-2" />
                        View Versions
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(asset)} className="text-red-500">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAssets.map(asset => (
            <Card key={asset.id} className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg p-4 hover:border-[#7C3AED] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#111111] rounded flex items-center justify-center">
                  {getFileIcon(asset)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-white truncate">{asset.file_name}</p>
                    <Badge className="text-xs">v{asset.version}</Badge>
                    <Badge className={`text-xs ${CATEGORY_COLORS[asset.category]}`}>
                      {asset.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>{formatFileSize(asset.file_size || 0)}</span>
                    <span>•</span>
                    <span>{new Date(asset.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-xs">
                  {getInitials(profile?.full_name || 'U')}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleDownload(asset)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPreviewAsset(asset)}>
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCopyLink(asset)}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setSelectedAsset(asset)
                      setNewFileName(asset.file_name)
                      setRenameModalOpen(true)
                    }}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDelete(asset)} className="text-red-500">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>
      )}

      {filteredAssets.length === 0 && !uploading && (
        <div className="text-center text-gray-400 py-12">
          <File className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No assets in this category</p>
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <Dialog open={!!previewAsset} onOpenChange={() => setPreviewAsset(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{previewAsset.file_name}</DialogTitle>
            </DialogHeader>
            <div className="bg-[#111111] rounded-lg overflow-hidden">
              {previewAsset.file_type?.startsWith('image/') ? (
                <img src={previewAsset.file_url} alt={previewAsset.file_name} className="w-full" />
              ) : previewAsset.file_type?.startsWith('video/') ? (
                <video src={previewAsset.file_url} controls className="w-full" />
              ) : previewAsset.file_type === 'application/pdf' ? (
                <iframe src={previewAsset.file_url} className="w-full h-96" />
              ) : (
                <div className="p-8 text-center text-gray-400">
                  <File className="w-16 h-16 mx-auto mb-4" />
                  <p>Preview not available for this file type</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Version History Panel */}
      {versionHistoryOpen && selectedAsset && (
        <div className="fixed inset-y-0 right-0 w-96 bg-[#111111] border-l border-[#2A2A2A] p-4 overflow-y-auto z-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Version History</h3>
            <Button variant="ghost" size="icon" onClick={() => setVersionHistoryOpen(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {assets
              .filter(a => a.file_name === selectedAsset.file_name && a.category === selectedAsset.category)
              .sort((a, b) => b.version - a.version)
              .map(asset => (
                <Card key={asset.id} className="bg-[#1C1C1C] border border-[#2A2A2A] p-3">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className="text-xs">v{asset.version}</Badge>
                    <span className="text-xs text-gray-400">{new Date(asset.created_at).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-xs">
                      {getInitials(profile?.full_name || 'U')}
                    </div>
                    <span className="text-sm text-gray-300">Uploaded by {profile?.full_name}</span>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameModalOpen && selectedAsset && (
        <Dialog open={renameModalOpen} onOpenChange={setRenameModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename Asset</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="New file name"
                className="bg-[#1C1C1C] border-[#2A2A2A]"
              />
              <div className="flex gap-2">
                <Button onClick={handleRename} className="flex-1 bg-[#7C3AED] hover:bg-[#9D69F3]">
                  Rename
                </Button>
                <Button onClick={() => setRenameModalOpen(false)} variant="outline" className="border-[#2A2A2A]">
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
