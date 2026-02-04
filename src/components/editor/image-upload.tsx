'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface UploadedImage {
  url: string
  name: string
}

interface ImageUploadProps {
  onImageSelect: (url: string) => void
  onImagesChange?: (images: UploadedImage[]) => void
}

export function ImageUpload({ onImageSelect, onImagesChange }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState<UploadedImage[]>([])
  const [dragActive, setDragActive] = useState(false)

  const uploadFile = async (file: File): Promise<UploadedImage | null> => {
    const supabase = createClient()
    
    // Generate unique filename with date-based path
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const path = `${year}/${month}/${timestamp}-${safeName}`

    const { data, error } = await supabase.storage
      .from('media')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('Upload error:', error)
      toast.error(`Fehler beim Hochladen: ${error.message}`)
      return null
    }

    const { data: urlData } = supabase.storage
      .from('media')
      .getPublicUrl(data.path)

    return {
      url: urlData.publicUrl,
      name: file.name,
    }
  }

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    const imageFiles = fileArray.filter(f => f.type.startsWith('image/'))
    
    if (imageFiles.length === 0) {
      toast.error('Bitte nur Bilddateien hochladen')
      return
    }

    setUploading(true)
    const uploadedImages: UploadedImage[] = []

    for (const file of imageFiles) {
      const result = await uploadFile(file)
      if (result) {
        uploadedImages.push(result)
      }
    }

    if (uploadedImages.length > 0) {
      const newImages = [...images, ...uploadedImages]
      setImages(newImages)
      onImagesChange?.(newImages)
      
      // If only one image uploaded and no gallery mode, auto-select it
      if (uploadedImages.length === 1 && !onImagesChange) {
        onImageSelect(uploadedImages[0].url)
      } else {
        toast.success(`${uploadedImages.length} Bild(er) hochgeladen`)
      }
    }

    setUploading(false)
  }, [images, onImagesChange, onImageSelect])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }, [handleFiles])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)
    onImagesChange?.(newImages)
  }

  return (
    <div className="space-y-4">
      <Label>Bilder</Label>
      
      {/* Drop Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-colors
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${uploading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />
        
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            <p className="text-sm text-gray-500">Wird hochgeladen...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="h-8 w-8 text-gray-400" />
            <p className="text-sm text-gray-600">
              Bilder hierher ziehen oder <span className="text-blue-600 font-medium">klicken</span>
            </p>
            <p className="text-xs text-gray-400">PNG, JPG, GIF bis 10MB</p>
          </div>
        )}
      </div>

      {/* Image Gallery */}
      {images.length > 0 && (
        <div className="space-y-2">
          <Label>Hochgeladene Bilder</Label>
          <div className="grid grid-cols-2 gap-2">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative group rounded-lg overflow-hidden border bg-gray-50"
              >
                <img
                  src={image.url}
                  alt={image.name}
                  className="w-full h-24 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onImageSelect(image.url)}
                  >
                    <ImageIcon className="h-4 w-4 mr-1" />
                    Einfügen
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeImage(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500 p-1 truncate">{image.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
