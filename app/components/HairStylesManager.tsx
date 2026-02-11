import { useState, useEffect, useRef } from 'react'
import { Plus, Edit, Trash2, Check, X, Sparkles, RefreshCw, Layers, PlusCircle, Search, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import ImageUpload from './ImageUpload'

interface PriceVariation {
  name: string
  price: number
}

interface HairStyle {
  _id: string
  category: string
  name: string
  value: string
  price?: number
  priceVariations?: PriceVariation[]
  variationLabel?: string
  description?: string
  imageUrl?: string
  imagePublicId?: string
  duration?: string
  isTrending?: boolean
  imagePosition?: 'top' | 'center' | 'bottom'
  isActive: boolean
}

interface ServiceCategory {
  _id: string
  name: string
  description: string
  imageUrl?: string
  imagePublicId?: string
  imagePosition?: 'top' | 'center' | 'bottom'
  isActive: boolean
  order: number
  createdAt?: string
  updatedAt?: string
}

export default function HairStylesManager() {
  const [hairStyles, setHairStyles] = useState<HairStyle[]>([])
  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [newStyle, setNewStyle] = useState({
    category: '',
    name: '',
    value: '',
    price: 0,
    priceVariations: [] as PriceVariation[],
    variationLabel: 'Select Length',
    description: '',
    imageUrl: '',
    imagePublicId: '',
    duration: '',
    isTrending: false,
    imagePosition: 'top' as 'top' | 'center' | 'bottom',
    isActive: true
  })

  const [useVariations, setUseVariations] = useState(false)
  const [editUseVariations, setEditUseVariations] = useState(false)
  
  const [editingStyle, setEditingStyle] = useState<HairStyle | null>(null)
  const [seedingStatus, setSeedingStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  
  // Category management state
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    imageUrl: '',
    imagePublicId: '',
    imagePosition: 'top' as 'top' | 'center' | 'bottom',
    isActive: true
  })
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null)
  const [categoryFormDirty, setCategoryFormDirty] = useState(false)
  
  // Add this new state to the component after other state declarations
  const [deletingStyle, setDeletingStyle] = useState<string | null>(null)
  
  // Add a state variable to track which category is being deleted
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null)
  const [styleSearchQuery, setStyleSearchQuery] = useState('')
  const editFormRef = useRef<HTMLDivElement>(null)
  const categoryEditFormRef = useRef<HTMLDivElement>(null)
  const initialEditingStyleRef = useRef<HairStyle | null>(null)
  
  // Get categories for dropdown - ensure categories is an array before filtering
  const categoryOptions = Array.isArray(categories) 
    ? categories
        .filter(cat => cat.isActive)
        .sort((a, b) => a.order - b.order)
        .map(cat => cat.name)
    : [];

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchHairStyles(), fetchCategories()]);
    };
    loadData();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess(null)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/service-categories');
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      const data = await response.json();
      
      // Ensure categories is an array
      setCategories(Array.isArray(data) ? data : []);
      
      // If there are no categories, seed the default ones
      if (Array.isArray(data) && data.length === 0) {
        await seedDefaultCategories();
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories');
      setCategories([]); // Set to empty array on error
    }
  };
  
  const seedDefaultCategories = async () => {
    try {
      const response = await fetch('/api/seed-categories');
      if (!response.ok) {
        throw new Error('Failed to seed default categories');
      }
      await fetchCategories();
    } catch (error) {
      console.error('Error seeding default categories:', error);
    }
  };
  
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newCategory.name) {
      setError('Category name is required');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/service-categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCategory),
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add category');
      }
      
      await fetchCategories();
      setSuccess('Category added successfully');
      setNewCategory({
        name: '',
        description: '',
        imageUrl: '',
        imagePublicId: '',
        imagePosition: 'top',
        isActive: true
      });
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Failed to add category');
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingCategory || !editingCategory.name) {
      setError('Category name is required');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/service-categories', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingCategory),
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update category');
      }
      
      await fetchCategories();
      setSuccess('Category updated successfully');
      setEditingCategory(null);
      setCategoryFormDirty(false);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Failed to update category');
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This may affect hair styles using this category.')) {
      return;
    }
    
    try {
      setError(null);
      setDeletingCategory(id); // Set deleting category state
      
      // Create a slight delay before actual deletion to allow animation to be noticed
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const response = await fetch(`/api/service-categories?id=${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete category');
      }
      
      await fetchCategories();
      setSuccess('Category deleted successfully');
      setDeletingCategory(null); // Reset deleting state
      
    } catch (error) {
      setDeletingCategory(null); // Reset on error
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Failed to delete category');
      }
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHairStyles = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/hair-styles')
      if (!response.ok) {
        throw new Error('Failed to fetch hair styles')
      }
      const data = await response.json()
      setHairStyles(Array.isArray(data) ? data : [])
    } catch (error) {
      setError('Failed to load hair styles')
      console.error(error)
      setHairStyles([])
    } finally {
      setLoading(false)
    }
  }

  const handleSeedDefaultStyles = async (force: boolean = false) => {
    try {
      setSeedingStatus('loading')
      setError(null)
      setSuccess(null)
      
      const options = force ? {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ force }),
      } : undefined
      
      const response = await fetch('/api/seed-hairstyles', options)
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to seed default hairstyles')
      }
      
      const result = await response.json()
      setSuccess(result.message)
      setSeedingStatus('success')
      
      // Refresh the list
      await fetchHairStyles()
    } catch (error) {
      setSeedingStatus('error')
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Failed to seed default hairstyles')
      }
      console.error(error)
      // Ensure we still try to fetch hairstyles even if seeding failed
      await fetchHairStyles()
    } finally {
      setSeedingStatus('idle')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    if (editingStyle) {
      setEditingStyle({
        ...editingStyle,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      })
    } else {
      setNewStyle({
        ...newStyle,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      })
    }
  }

  const generateValue = (category: string, name: string) => {
    if (!category || !name) return ''
    
    // Convert to lowercase, replace spaces with hyphens, and remove special characters
    const baseValue = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    
    // Add category prefix
    const categoryPrefix = category.toLowerCase().replace(/\s+/g, '-')
    
    return `${categoryPrefix}-${baseValue}`
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const category = e.target.value
    
    if (editingStyle) {
      const updatedStyle = {
        ...editingStyle,
        category,
        value: generateValue(category, editingStyle.name)
      }
      setEditingStyle(updatedStyle)
    } else {
      const updatedStyle = {
        ...newStyle,
        category,
        value: generateValue(category, newStyle.name)
      }
      setNewStyle(updatedStyle)
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    
    if (editingStyle) {
      const updatedStyle = {
        ...editingStyle,
        name,
        value: generateValue(editingStyle.category, name)
      }
      setEditingStyle(updatedStyle)
    } else {
      const updatedStyle = {
        ...newStyle,
        name,
        value: generateValue(newStyle.category, name)
      }
      setNewStyle(updatedStyle)
    }
  }

  const handleAddStyle = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newStyle.category || !newStyle.name) {
      setError('Category and name are required')
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/hair-styles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newStyle),
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to add hair style')
      }
      
      await fetchHairStyles()
      setSuccess('Hair style added successfully')
      setNewStyle({
        category: '',
        name: '',
        value: '',
        price: 0,
        priceVariations: [],
        variationLabel: 'Select Length',
        description: '',
        imageUrl: '',
        imagePublicId: '',
        duration: '',
        isTrending: false,
        imagePosition: 'top',
        isActive: true
      })
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Failed to add hair style')
      }
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStyle = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!editingStyle || !editingStyle.category || !editingStyle.name) {
      setError('Category and name are required')
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/hair-styles', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingStyle),
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update hair style')
      }
      
      await fetchHairStyles()
      setSuccess('Hair style updated successfully')
      setEditingStyle(null)
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Failed to update hair style')
      }
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteStyle = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hair style?')) {
      return
    }
    
    try {
      setError(null)
      setDeletingStyle(id) // Set deleting state
      
      // Create a slight delay before actual deletion to allow animation to be noticed
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const response = await fetch(`/api/hair-styles?id=${id}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete hair style')
      }
      
      await fetchHairStyles()
      setSuccess('Hair style deleted successfully')
      setDeletingStyle(null) // Reset deleting state
      
    } catch (error) {
      setDeletingStyle(null) // Reset on error
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Failed to delete hair style')
      }
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (style: HairStyle) => {
    try {
      setLoading(true)
      setError(null)
      
      const updatedStyle = {
        ...style,
        isActive: !style.isActive
      }
      
      const response = await fetch('/api/hair-styles', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedStyle),
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to update hair style')
      }
      
      await fetchHairStyles()
      setSuccess(`Hair style ${updatedStyle.isActive ? 'activated' : 'deactivated'} successfully`)
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Failed to update hair style')
      }
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // Add a new handler function for category name input changes
  const handleCategoryNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewCategory(prev => ({...prev, name: value}));
  };

  // Add a new handler function for category description input changes
  const handleCategoryDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewCategory(prev => ({...prev, description: value}));
  };

  // Add a new handler function for category active checkbox changes
  const handleCategoryActiveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setNewCategory(prev => ({...prev, isActive: checked}));
  };

  // Add handlers for editing category fields
  const handleEditCategoryNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingCategory) {
      const value = e.target.value;
      setEditingCategory({...editingCategory, name: value});
    }
  };

  const handleEditCategoryDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingCategory) {
      const value = e.target.value;
      setEditingCategory({...editingCategory, description: value});
    }
  };

  const handleEditCategoryActiveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingCategory) {
      const checked = e.target.checked;
      setEditingCategory({...editingCategory, isActive: checked});
    }
  };

  // Filter styles by search (like idohairstudios)
  const filteredStyles = Array.isArray(hairStyles)
    ? hairStyles.filter((style) => {
        if (!styleSearchQuery.trim()) return true
        const q = styleSearchQuery.toLowerCase()
        return (
          style.name.toLowerCase().includes(q) ||
          (style.category && style.category.toLowerCase().includes(q)) ||
          (style.value && style.value.toLowerCase().includes(q))
        )
      })
    : []
  const groupedStyles = filteredStyles.reduce((acc, style) => {
    if (!acc[style.category]) acc[style.category] = []
    acc[style.category].push(style)
    return acc
  }, {} as Record<string, HairStyle[]>)

  // Scroll edit form into view when user clicks Edit (style)
  useEffect(() => {
    if (editingStyle && editFormRef.current) {
      const t = setTimeout(() => {
        editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      return () => clearTimeout(t)
    }
  }, [editingStyle?._id])

  // Scroll category edit form into view when user clicks Edit on a category
  useEffect(() => {
    if (editingCategory && categoryEditFormRef.current) {
      const t = setTimeout(() => {
        categoryEditFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      return () => clearTimeout(t)
    }
  }, [editingCategory?._id])

  // Clear style initial snapshot when closing style edit
  useEffect(() => {
    if (!editingStyle) initialEditingStyleRef.current = null
  }, [editingStyle])

  // Deep compare style for dirty check (only prompt when user actually changed something)
  const styleFormEquals = (a: HairStyle, b: HairStyle) =>
    a._id === b._id &&
    a.category === b.category &&
    a.name === b.name &&
    a.value === b.value &&
    (a.price ?? 0) === (b.price ?? 0) &&
    (a.variationLabel ?? '') === (b.variationLabel ?? '') &&
    (a.description ?? '') === (b.description ?? '') &&
    (a.imageUrl ?? '') === (b.imageUrl ?? '') &&
    (a.imagePublicId ?? '') === (b.imagePublicId ?? '') &&
    (a.duration ?? '') === (b.duration ?? '') &&
    (a.isTrending ?? false) === (b.isTrending ?? false) &&
    (a.imagePosition ?? 'top') === (b.imagePosition ?? 'top') &&
    (a.isActive ?? true) === (b.isActive ?? true) &&
    JSON.stringify(a.priceVariations || []) === JSON.stringify(b.priceVariations || [])

  const hasStyleFormDirty = !!(
    editingStyle &&
    initialEditingStyleRef.current &&
    !styleFormEquals(editingStyle, initialEditingStyleRef.current)
  )
  const hasCategoryFormDirty = !!editingCategory && categoryFormDirty
  const hasUnsavedChanges = hasStyleFormDirty || hasCategoryFormDirty

  const confirmLeave = (action: () => void) => {
    if (!hasUnsavedChanges) {
      action()
      return
    }
    if (window.confirm('Please save your changes before leaving.')) {
      action()
    }
  }

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  // Add this new component inside the HairStylesManager function
  const CategoryManager = ({ categoryEditFormRef, onConfirmLeave, onCategoryFormDirty }: { categoryEditFormRef?: React.RefObject<HTMLDivElement | null>; onConfirmLeave: (action: () => void) => void; onCategoryFormDirty?: (dirty: boolean) => void }) => {
    // Create local state for the form fields to prevent focus loss
    const [localCategoryName, setLocalCategoryName] = useState(newCategory.name);
    const [localCategoryDescription, setLocalCategoryDescription] = useState(newCategory.description);
    const [localCategoryImageUrl, setLocalCategoryImageUrl] = useState(newCategory.imageUrl || '');
    const [localCategoryImagePosition, setLocalCategoryImagePosition] = useState<'top' | 'center' | 'bottom'>(newCategory.imagePosition || 'top');
    
    // For editing
    const [localEditName, setLocalEditName] = useState('');
    const [localEditDescription, setLocalEditDescription] = useState('');
    const [localEditImagePosition, setLocalEditImagePosition] = useState<'top' | 'center' | 'bottom'>('top');
    
    // Set local state when editing category changes
    useEffect(() => {
      if (editingCategory) {
        setLocalEditName(editingCategory.name);
        setLocalEditDescription(editingCategory.description);
        setLocalEditImagePosition(editingCategory.imagePosition || 'top');
      }
    }, [editingCategory]);
    
    // Handle form submission for new category
    const handleSubmitNewCategory = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Update parent state immediately before submitting
      setNewCategory({
        ...newCategory,
        name: localCategoryName,
        description: localCategoryDescription,
        imageUrl: newCategory.imageUrl || '',
        imagePublicId: newCategory.imagePublicId || '',
        imagePosition: localCategoryImagePosition
      });
      
      // Use the updated values directly for submission
      const updatedCategory = {
        ...newCategory,
        name: localCategoryName,
        description: localCategoryDescription,
        imageUrl: newCategory.imageUrl || '',
        imagePublicId: newCategory.imagePublicId || '',
        imagePosition: localCategoryImagePosition
      };
      
      try {
        setLoading(true);
        setError(null);
        
        fetch('/api/service-categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedCategory),
        })
        .then(response => {
          if (!response.ok) {
            return response.json().then(data => {
              throw new Error(data.error || 'Failed to add category');
            });
          }
          return fetchCategories();
        })
        .then(() => {
          setSuccess('Category added successfully');
          // Reset local and parent state
          setLocalCategoryName('');
          setLocalCategoryDescription('');
          setLocalCategoryImageUrl('');
          setLocalCategoryImagePosition('top');
          setNewCategory({
            name: '',
            description: '',
            imageUrl: '',
            imagePublicId: '',
            imagePosition: 'top',
            isActive: true
          });
        })
        .catch(error => {
          if (error instanceof Error) {
            setError(error.message);
          } else {
            setError('Failed to add category');
          }
          console.error(error);
        })
        .finally(() => {
          setLoading(false);
        });
      } catch (error) {
        setLoading(false);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('Failed to add category');
        }
        console.error(error);
      }
    };
    
    // Handle form submission for editing category
    const handleSubmitEditCategory = (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!editingCategory) return;
      
      const updatedCategory = {
        ...editingCategory,
        name: localEditName,
        description: localEditDescription,
        imageUrl: editingCategory.imageUrl ?? '',
        imagePublicId: editingCategory.imagePublicId ?? '',
        imagePosition: localEditImagePosition
      };
      
      try {
        setLoading(true);
        setError(null);
        
        fetch('/api/service-categories', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedCategory),
        })
        .then(response => {
          if (!response.ok) {
            return response.json().then(data => {
              throw new Error(data.error || 'Failed to update category');
            });
          }
          return fetchCategories();
        })
        .then(() => {
          setSuccess('Category updated successfully');
          setEditingCategory(null);
          setCategoryFormDirty(false);
        })
        .catch(error => {
          if (error instanceof Error) {
            setError(error.message);
          } else {
            setError('Failed to update category');
          }
          console.error(error);
        })
        .finally(() => {
          setLoading(false);
        });
      } catch (error) {
        setLoading(false);
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError('Failed to update category');
        }
        console.error(error);
      }
    };

  return (
      <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 p-4 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-['Noto_Serif_Display'] text-white">Manage Service Categories</h3>
          <button
            onClick={() => onConfirmLeave(() => { setEditingCategory(null); setCategoryFormDirty(false); setShowCategoryManager(false); })}
            className="text-gray-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        
        {editingCategory ? (
          <div ref={categoryEditFormRef as React.RefObject<HTMLDivElement>} className="space-y-4">
            <div className="sticky top-0 z-20 -mx-4 -mt-4 px-4 pt-4 pb-3 mb-4 bg-gradient-to-b from-pink-500/30 to-transparent border-b border-pink-500/30 rounded-t-lg">
              <p className="text-pink-200 text-sm font-medium flex items-center gap-2">
                <Edit size={18} />
                Editing: <span className="text-white">{editingCategory.name}</span>
              </p>
              <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                <ChevronDown size={14} />
                Scroll down to change details, then click Update Category at the bottom.
              </p>
              <button
                type="button"
                onClick={() => onConfirmLeave(() => { setEditingCategory(null); setCategoryFormDirty(false); })}
                className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
                title="Cancel editing"
              >
                <X size={18} />
              </button>
            </div>
            <h4 className="text-xs text-gray-400 uppercase tracking-wider">Edit Category</h4>
            <form onSubmit={handleSubmitEditCategory} className="space-y-3">
              <div>
                <label className="lash-label">Category Name</label>
                <input
                  type="text"
                  value={localEditName}
                  onChange={(e) => { setLocalEditName(e.target.value); onCategoryFormDirty?.(true); }}
                  className="hair-style-input"
                  required
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="lash-label">Description (Optional)</label>
                <input
                  type="text"
                  value={localEditDescription}
                  onChange={(e) => { setLocalEditDescription(e.target.value); onCategoryFormDirty?.(true); }}
                  className="hair-style-input"
                  autoComplete="off"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingCategory.isActive}
                  onChange={(e) => { handleEditCategoryActiveChange(e); onCategoryFormDirty?.(true); }}
                  className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                />
                <span className="text-gray-300 text-sm">Active</span>
              </div>
              <div>
                <label className="lash-label">Image Position</label>
                <select
                  value={localEditImagePosition}
                  onChange={(e) => { setLocalEditImagePosition(e.target.value as 'top' | 'center' | 'bottom'); onCategoryFormDirty?.(true); }}
                  className="hair-style-input"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <ImageUpload
                imageUrl={editingCategory.imageUrl || ''}
                onUpload={(url, publicId) => { setEditingCategory({ ...editingCategory, imageUrl: url, imagePublicId: publicId }); onCategoryFormDirty?.(true); }}
                onRemove={() => { setEditingCategory({ ...editingCategory, imageUrl: '', imagePublicId: '' }); onCategoryFormDirty?.(true); }}
                folder="categories"
                label="Category Cover Photo"
              />
              <div className="flex justify-end gap-2">
          <button
                  type="button"
                  onClick={() => onConfirmLeave(() => { setEditingCategory(null); setCategoryFormDirty(false); })}
                  className="px-3 py-1.5 text-gray-400 hover:text-white text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="hair-style-button"
                  disabled={loading}
                >
                  <Check size={16} />
                  Update Category
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <h4 className="text-xs text-gray-400 uppercase tracking-wider">Add New Category</h4>
            <form onSubmit={handleSubmitNewCategory} className="space-y-3">
              <div>
                <label className="lash-label">Category Name</label>
                <input
                  type="text"
                  value={localCategoryName}
                  onChange={(e) => setLocalCategoryName(e.target.value)}
                  className="hair-style-input"
                  required
                  placeholder="e.g. BRAIDS, TWIST, etc."
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="lash-label">Description (Optional)</label>
                <input
                  type="text"
                  value={localCategoryDescription}
                  onChange={(e) => setLocalCategoryDescription(e.target.value)}
                  className="hair-style-input"
                  placeholder="Short description of this category"
                  autoComplete="off"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newCategory.isActive}
                  onChange={handleCategoryActiveChange}
                  className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                />
                <span className="text-gray-300 text-sm">Active</span>
              </div>
              <div>
                <label className="lash-label">Image Position</label>
                <select
                  value={localCategoryImagePosition}
                  onChange={(e) => setLocalCategoryImagePosition(e.target.value as 'top' | 'center' | 'bottom')}
                  className="hair-style-input"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              <ImageUpload
                imageUrl={localCategoryImageUrl}
                onUpload={(url, publicId) => {
                  setLocalCategoryImageUrl(url);
                  setNewCategory({ ...newCategory, imageUrl: url, imagePublicId: publicId });
                }}
                onRemove={() => {
                  setLocalCategoryImageUrl('');
                  setNewCategory({ ...newCategory, imageUrl: '', imagePublicId: '' });
                }}
                folder="categories"
                label="Category Cover Photo"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="hair-style-button"
                  disabled={loading}
                >
                  <Plus size={16} />
                  Add Category
                </button>
              </div>
            </form>
          </div>
        )}
        
        <div className="border-t border-gray-800 pt-4">
          <h4 className="text-xs text-gray-400 uppercase tracking-wider mb-3">Existing Categories</h4>
          <div className="space-y-2 category-container pr-1">
            {categories.length === 0 ? (
              <p className="text-gray-400 text-sm">No categories found.</p>
            ) : (
              categories.map(category => (
                <motion.div 
                  key={category._id} 
                  className="bg-black/60 p-3 rounded border border-gray-800 flex justify-between items-center"
                  initial={{ opacity: 1, x: 0 }}
                  animate={{ 
                    opacity: deletingCategory === category._id ? 0.3 : 1,
                    x: deletingCategory === category._id ? 50 : 0,
                    scale: deletingCategory === category._id ? 0.95 : 1,
                    backgroundColor: deletingCategory === category._id ? 'rgba(239, 68, 68, 0.1)' : 'transparent'
                  }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${category.isActive ? 'bg-green-400' : 'bg-gray-500'}`}></span>
                      <h5 className="text-white">{category.name}</h5>
                    </div>
                    {category.description && (
                      <p className="text-xs text-gray-400 mt-1">{category.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onConfirmLeave(() => { setEditingCategory(category); setCategoryFormDirty(false); })}
                      className="p-1 rounded-full text-blue-400 hover:bg-blue-500/10"
                      disabled={deletingCategory === category._id}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category._id)}
                      className="p-1 rounded-full text-red-400 hover:bg-red-500/10"
                      disabled={deletingCategory === category._id}
                    >
                      {deletingCategory === category._id ? (
                        <span className="px-2 animate-pulse text-xs">Deleting...</span>
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 p-4 flex flex-col flex-1 min-h-0 w-full">
      <div className="flex justify-between items-center flex-shrink-0">
        <h2 className="text-lg font-['Noto_Serif_Display'] text-white">Hair Styles Manager</h2>
        <div className="flex gap-2">
          <button
            onClick={() => confirmLeave(() => setShowCategoryManager(true))}
            className="px-2 py-1 text-xs bg-pink-500/20 text-pink-200 rounded hover:bg-pink-500/30 flex items-center gap-1 transition"
          >
            <Layers size={12} />
            Categories
          </button>
          <button
            onClick={() => handleSeedDefaultStyles()}
            disabled={seedingStatus === 'loading'}
            className="px-2 py-1 text-xs bg-pink-500/20 text-pink-200 rounded hover:bg-pink-500/30 flex items-center gap-1 transition"
            title="Add default hairstyles if none exist"
          >
            <Sparkles size={12} />
            {seedingStatus === 'loading' ? 'Seeding...' : 'Seed'}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="p-3 bg-red-900/30 border border-red-700/50 text-red-200 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      {success && (
        <div className="p-3 bg-green-900/30 border border-green-700/50 text-green-200 rounded-lg text-sm flex-shrink-0">
          {success}
        </div>
      )}
      
      {showCategoryManager ? (
        <div className="flex-1 min-h-0 overflow-auto">
          <CategoryManager categoryEditFormRef={categoryEditFormRef} onConfirmLeave={confirmLeave} onCategoryFormDirty={setCategoryFormDirty} />
        </div>
      ) : (
        <>
      {editingStyle ? (
            <div ref={editFormRef} className="flex-1 min-h-0 overflow-auto bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 p-4">
              <div className="sticky top-0 z-20 -mx-4 -mt-4 px-4 pt-4 pb-3 mb-4 bg-gradient-to-b from-pink-500/30 to-transparent border-b border-pink-500/30 rounded-t-lg">
                <p className="text-pink-200 text-sm font-medium flex items-center gap-2">
                  <Edit size={18} />
                  Editing: <span className="text-white">{editingStyle.name}</span>
                </p>
                <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                  <ChevronDown size={14} />
                  Scroll down to change details, then click Save Changes at the bottom.
                </p>
                <button
                  type="button"
                  onClick={() => confirmLeave(() => setEditingStyle(null))}
                  className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
                  title="Cancel editing"
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="text-sm font-['Noto_Serif_Display'] text-white mb-3">Edit Hair Style</h3>
          <form onSubmit={handleUpdateStyle} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                    <label className="lash-label">Category</label>
                    <div className="relative">
                <select
                  name="category"
                  value={editingStyle.category}
                  onChange={handleCategoryChange}
                        className="hair-style-input pr-12"
                  required
                >
                  <option value="">Select Category</option>
                        {categoryOptions.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                      <button
                        type="button"
                        onClick={() => setShowCategoryManager(true)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-pink-400 hover:text-pink-300"
                        title="Manage Categories"
                      >
                        <PlusCircle size={16} />
                      </button>
                    </div>
              </div>
              
              <div>
                    <label className="lash-label">Name</label>
                <input
                  type="text"
                  name="name"
                  value={editingStyle.name}
                  onChange={handleNameChange}
                      className="hair-style-input"
                  required
                />
              </div>
              
              <div>
                    <label className="lash-label">Value (auto-generated)</label>
                <input
                  type="text"
                  name="value"
                  value={editingStyle.value}
                  readOnly
                      className="hair-style-input bg-black/60"
                />
              </div>

              <div className="md:col-span-2 bg-black/30 rounded-lg p-4 border border-gray-800">
                <label className="lash-label mb-3 block">Pricing</label>
                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      checked={!editUseVariations}
                      onChange={() => {
                        setEditUseVariations(false);
                        setEditingStyle(editingStyle ? { ...editingStyle, priceVariations: [] } : null);
                      }}
                      className="mr-2 text-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Single Price</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      checked={editUseVariations}
                      onChange={() => {
                        setEditUseVariations(true);
                        setEditingStyle(editingStyle ? { ...editingStyle, price: 0 } : null);
                      }}
                      className="mr-2 text-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Multiple Variations</span>
                  </label>
                </div>
                {!editUseVariations ? (
                  <div>
                    <label className="lash-label">Price (GH₵)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={editingStyle.price ?? 0}
                      onChange={(e) => setEditingStyle({ ...editingStyle, price: parseFloat(e.target.value) || 0 })}
                      className="hair-style-input"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="lash-label">Variation Label</label>
                      <select
                        value={editingStyle.variationLabel || 'Select Length'}
                        onChange={(e) => setEditingStyle({ ...editingStyle, variationLabel: e.target.value })}
                        className="hair-style-input"
                      >
                        <option value="Select Length">Select Length</option>
                        <option value="Select Length & Rows">Select Length & Rows</option>
                        <option value="Select Hair and workmanship">Select Hair and workmanship</option>
                        <option value="Select Size">Select Size</option>
                        <option value="Select Style Option">Select Style Option</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="lash-label">Variations</label>
                      {(editingStyle.priceVariations || []).map((variation, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={variation.name}
                            onChange={(e) => {
                              const updated = [...(editingStyle.priceVariations || [])];
                              updated[index] = { ...variation, name: e.target.value };
                              setEditingStyle({ ...editingStyle, priceVariations: updated });
                            }}
                            className="hair-style-input flex-1"
                            placeholder="e.g. Shoulder, Midback"
                          />
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={variation.price}
                            onChange={(e) => {
                              const updated = [...(editingStyle.priceVariations || [])];
                              updated[index] = { ...variation, price: parseFloat(e.target.value) || 0 };
                              setEditingStyle({ ...editingStyle, priceVariations: updated });
                            }}
                            className="hair-style-input w-24"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (editingStyle.priceVariations || []).filter((_, i) => i !== index);
                              setEditingStyle({ ...editingStyle, priceVariations: updated });
                            }}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setEditingStyle({
                          ...editingStyle,
                          priceVariations: [...(editingStyle.priceVariations || []), { name: '', price: 0 }]
                        })}
                        className="flex items-center gap-1 text-sm text-pink-400 hover:text-pink-300 mt-2"
                      >
                        <Plus size={16} />
                        Add Variation
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="lash-label">Duration</label>
                <input
                  type="text"
                  name="duration"
                  value={editingStyle.duration || ''}
                  onChange={(e) => setEditingStyle({ ...editingStyle, duration: e.target.value })}
                  className="hair-style-input"
                  placeholder="e.g. 3-4 hours"
                />
              </div>
              <div>
                <label className="lash-label">Image Alignment</label>
                <select
                  value={editingStyle.imagePosition || 'top'}
                  onChange={(e) => setEditingStyle({ ...editingStyle, imagePosition: e.target.value as 'top' | 'center' | 'bottom' })}
                  className="hair-style-input"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              
                  <div className="flex items-center gap-4 pt-5">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={editingStyle.isActive}
                    onChange={handleInputChange}
                        className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                  />
                      <span className="text-gray-300 text-sm">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={editingStyle.isTrending ?? false}
                    onChange={(e) => setEditingStyle({ ...editingStyle, isTrending: e.target.checked })}
                    className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                  />
                  <span className="text-gray-300 text-sm">Trending</span>
                </label>
              </div>
            </div>

                <div>
                  <label className="lash-label">Description</label>
                  <textarea
                    value={editingStyle.description || ''}
                    onChange={(e) => setEditingStyle({ ...editingStyle, description: e.target.value })}
                    className="hair-style-input resize-none"
                    rows={2}
                    placeholder="Brief description..."
                  />
                </div>
                <ImageUpload
                  imageUrl={editingStyle.imageUrl || ''}
                  onUpload={(url, publicId) => setEditingStyle({ ...editingStyle, imageUrl: url, imagePublicId: publicId })}
                  onRemove={() => setEditingStyle({ ...editingStyle, imageUrl: '', imagePublicId: '' })}
                  folder="hairstyles"
                  label="Style Image"
                />
            
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => confirmLeave(() => setEditingStyle(null))}
                    className="px-3 py-1.5 text-gray-400 hover:text-white text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                    className="hair-style-button"
                disabled={loading}
              >
                <Check size={16} />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      ) : (
            <div className="flex-1 min-h-0 overflow-auto bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 p-4">
              <h3 className="text-sm font-['Noto_Serif_Display'] text-white mb-3">Add New Hair Style</h3>
          <form onSubmit={handleAddStyle} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                    <label className="lash-label">Category</label>
                    <div className="relative">
                <select
                  name="category"
                  value={newStyle.category}
                  onChange={handleCategoryChange}
                        className="hair-style-input pr-12"
                  required
                >
                  <option value="">Select Category</option>
                        {categoryOptions.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                      <button
                        type="button"
                        onClick={() => setShowCategoryManager(true)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-pink-400 hover:text-pink-300"
                        title="Manage Categories"
                      >
                        <PlusCircle size={16} />
                      </button>
                    </div>
              </div>
              
              <div>
                    <label className="lash-label">Name</label>
                <input
                  type="text"
                  name="name"
                  value={newStyle.name}
                  onChange={handleNameChange}
                      className="hair-style-input"
                  required
                  placeholder="e.g. Faux Locs - Medium"
                />
              </div>
              
              <div>
                    <label className="lash-label">Value (auto-generated)</label>
                <input
                  type="text"
                  name="value"
                  value={newStyle.value}
                  readOnly
                      className="hair-style-input bg-black/60"
                />
              </div>

              <div className="md:col-span-2 bg-black/30 rounded-lg p-4 border border-gray-800">
                <label className="lash-label mb-3 block">Pricing</label>
                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      checked={!useVariations}
                      onChange={() => { setUseVariations(false); setNewStyle({ ...newStyle, priceVariations: [] }); }}
                      className="mr-2 text-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Single Price</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      checked={useVariations}
                      onChange={() => { setUseVariations(true); setNewStyle({ ...newStyle, price: 0 }); }}
                      className="mr-2 text-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Multiple Variations</span>
                  </label>
                </div>
                {!useVariations ? (
                  <div>
                    <label className="lash-label">Price (GH₵)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={newStyle.price}
                      onChange={(e) => setNewStyle({ ...newStyle, price: parseFloat(e.target.value) || 0 })}
                      className="hair-style-input"
                      placeholder="e.g. 880"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="lash-label">Variation Label</label>
                      <select
                        value={newStyle.variationLabel || 'Select Length'}
                        onChange={(e) => setNewStyle({ ...newStyle, variationLabel: e.target.value })}
                        className="hair-style-input"
                      >
                        <option value="Select Length">Select Length</option>
                        <option value="Select Length & Rows">Select Length & Rows</option>
                        <option value="Select Hair and workmanship">Select Hair and workmanship</option>
                        <option value="Select Size">Select Size</option>
                        <option value="Select Style Option">Select Style Option</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="lash-label">Variations</label>
                      {newStyle.priceVariations.map((variation, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={variation.name}
                            onChange={(e) => {
                              const updated = [...newStyle.priceVariations];
                              updated[index] = { ...variation, name: e.target.value };
                              setNewStyle({ ...newStyle, priceVariations: updated });
                            }}
                            className="hair-style-input flex-1"
                            placeholder="e.g. Shoulder, Midback"
                          />
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={variation.price}
                            onChange={(e) => {
                              const updated = [...newStyle.priceVariations];
                              updated[index] = { ...variation, price: parseFloat(e.target.value) || 0 };
                              setNewStyle({ ...newStyle, priceVariations: updated });
                            }}
                            className="hair-style-input w-24"
                          />
                          <button
                            type="button"
                            onClick={() => setNewStyle({ ...newStyle, priceVariations: newStyle.priceVariations.filter((_, i) => i !== index) })}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setNewStyle({ ...newStyle, priceVariations: [...newStyle.priceVariations, { name: '', price: 0 }] })}
                        className="flex items-center gap-1 text-sm text-pink-400 hover:text-pink-300 mt-2"
                      >
                        <Plus size={16} />
                        Add Variation
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="lash-label">Duration</label>
                <input
                  type="text"
                  name="duration"
                  value={newStyle.duration}
                  onChange={(e) => setNewStyle({ ...newStyle, duration: e.target.value })}
                  className="hair-style-input"
                  placeholder="e.g. 3-4 hours"
                />
              </div>
              <div>
                <label className="lash-label">Image Alignment</label>
                <select
                  value={newStyle.imagePosition || 'top'}
                  onChange={(e) => setNewStyle({ ...newStyle, imagePosition: e.target.value as 'top' | 'center' | 'bottom' })}
                  className="hair-style-input"
                >
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
              
                  <div className="flex items-center gap-4 pt-5">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={newStyle.isActive}
                    onChange={handleInputChange}
                        className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                  />
                      <span className="text-gray-300 text-sm">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isTrending"
                    checked={newStyle.isTrending}
                    onChange={(e) => setNewStyle({ ...newStyle, isTrending: e.target.checked })}
                    className="mr-2 h-5 w-5 text-pink-600 bg-black/60 border-gray-700 rounded focus:ring-pink-500/30"
                  />
                  <span className="text-gray-300 text-sm">Trending</span>
                </label>
              </div>
            </div>

                <div>
                  <label className="lash-label">Description</label>
                  <textarea
                    name="description"
                    value={newStyle.description}
                    onChange={(e) => setNewStyle({ ...newStyle, description: e.target.value })}
                    className="hair-style-input resize-none"
                    rows={2}
                    placeholder="Brief description..."
                  />
                </div>
                <ImageUpload
                  imageUrl={newStyle.imageUrl}
                  onUpload={(url, publicId) => setNewStyle({ ...newStyle, imageUrl: url, imagePublicId: publicId })}
                  onRemove={() => setNewStyle({ ...newStyle, imageUrl: '', imagePublicId: '' })}
                  folder="hairstyles"
                  label="Style Image"
                />
            
            <div className="flex justify-end">
              <button
                type="submit"
                    className="hair-style-button"
                disabled={loading}
              >
                <Plus size={16} />
                Add Hair Style
              </button>
            </div>
          </form>
        </div>
      )}
      
          <div className="flex-1 flex flex-col min-h-0 space-y-4">
            {loading && !showCategoryManager && <p className="text-center text-gray-400 text-sm py-4">Loading...</p>}
        
            {!loading && Object.keys(groupedStyles).length === 0 && !showCategoryManager && !styleSearchQuery && (
              <p className="text-center text-gray-400 text-sm py-4">No hair styles found. Add your first style above.</p>
        )}
            {!loading && styleSearchQuery && Object.keys(groupedStyles).length === 0 && !showCategoryManager && (
              <p className="text-center text-gray-400 text-sm py-4">No styles match &quot;{styleSearchQuery}&quot;. Try a different search.</p>
            )}

            {!showCategoryManager && hairStyles.length > 0 && (
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search styles by name, category..."
                    value={styleSearchQuery}
                    onChange={(e) => setStyleSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-10 bg-black border border-gray-700 rounded-lg text-white text-sm focus:border-pink-500/50 focus:outline-none"
                  />
                  {styleSearchQuery && (
                    <button type="button" onClick={() => setStyleSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                      <X size={16} />
                    </button>
                  )}
                </div>
                <span className="text-gray-500 text-sm whitespace-nowrap">{filteredStyles.length} of {hairStyles.length}</span>
              </div>
            )}
        
            {!showCategoryManager && (
              <div className="flex-1 min-h-0 overflow-auto border border-gray-800 rounded-lg admin-table-wrapper">
          {Object.entries(groupedStyles).map(([category, styles]) => (
            <div key={category} className="mb-4 last:mb-0">
                    <div className="bg-pink-500/20 px-4 py-2 text-sm font-['Noto_Serif_Display'] text-white sticky top-0 z-10">{category}</div>
                    <div className="hidden md:block overflow-x-auto">
                    <table className="w-full table-fixed admin-table">
                      <thead>
                        <tr>
                          <th className="w-1/2">Style Name</th>
                          <th className="w-1/6">Status</th>
                          <th className="w-1/3 text-right">Actions</th>
                  </tr>
                </thead>
                      <tbody>
                  {styles.map(style => (
                          <motion.tr 
                            key={style._id}
                            initial={{ opacity: 1, x: 0 }}
                            animate={{ 
                              opacity: deletingStyle === style._id ? 0.3 : 1,
                              x: deletingStyle === style._id ? 50 : 0,
                              scale: deletingStyle === style._id ? 0.95 : 1,
                              backgroundColor: deletingStyle === style._id ? 'rgba(239, 68, 68, 0.1)' : 'transparent'
                            }}
                            transition={{ duration: 0.5, ease: "easeInOut" }}
                            style={{ position: 'relative' }}
                          >
                      <td className="px-4 py-3">
                              <div className="text-white">{style.name}</div>
                              <div className="text-xs text-gray-400 truncate" title={style.value}>{style.value}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${
                                style.isActive 
                                  ? 'bg-green-500/20 text-green-300' 
                                  : 'bg-gray-700/50 text-gray-400'
                        }`}>
                          {style.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleToggleActive(style)}
                            className={`p-1 rounded-full ${
                              style.isActive 
                                      ? 'text-green-400 hover:bg-green-500/10' 
                                      : 'text-gray-500 hover:bg-gray-700/50'
                            }`}
                            title={style.isActive ? 'Deactivate' : 'Activate'}
                                  disabled={deletingStyle === style._id}
                          >
                            {style.isActive ? <Check size={18} /> : <X size={18} />}
                          </button>
                          <button
                            onClick={() => {
                              const styleWithDefaults = {
                                ...style,
                                priceVariations: style.priceVariations || [],
                                variationLabel: style.variationLabel || 'Select Length',
                              };
                              confirmLeave(() => {
                                initialEditingStyleRef.current = JSON.parse(JSON.stringify(styleWithDefaults));
                                setEditingStyle(styleWithDefaults);
                                setEditUseVariations(styleWithDefaults.priceVariations.length > 0);
                              });
                            }}
                                  className="p-1 rounded-full text-blue-400 hover:bg-blue-500/10"
                            title="Edit"
                                  disabled={deletingStyle === style._id}
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteStyle(style._id)}
                                  className="p-1 rounded-full text-red-400 hover:bg-red-500/10"
                            title="Delete"
                                  disabled={deletingStyle === style._id}
                          >
                                  {deletingStyle === style._id ? (
                                    <span className="px-2 animate-pulse text-xs">Deleting...</span>
                                  ) : (
                            <Trash2 size={18} />
                                  )}
                          </button>
                        </div>
                      </td>
                          </motion.tr>
                  ))}
                </tbody>
              </table>
                    </div>
                    <div className="md:hidden space-y-3 px-2 py-2">
                      {styles.map((style) => (
                        <motion.div
                          key={style._id}
                          className="bg-black/40 p-4 rounded-lg border border-gray-800 flex flex-col gap-3"
                          initial={{ opacity: 1, x: 0 }}
                          animate={{
                            opacity: deletingStyle === style._id ? 0.3 : 1,
                            x: deletingStyle === style._id ? 50 : 0,
                            backgroundColor: deletingStyle === style._id ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-white font-medium text-base">{style.name}</h4>
                              <p className="text-xs text-gray-500 mt-0.5">{style.value}</p>
                            </div>
                            <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${style.isActive ? 'bg-green-500/20 text-green-300' : 'bg-gray-700/50 text-gray-400'}`}>
                              {style.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 justify-end">
                            <button type="button" onClick={() => handleToggleActive(style)} className={`p-1.5 rounded-full ${style.isActive ? 'text-green-400 hover:bg-green-500/10' : 'text-gray-500 hover:bg-gray-700/50'}`} disabled={deletingStyle === style._id}>
                              {style.isActive ? <Check size={18} /> : <X size={18} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const styleWithDefaults = { ...style, priceVariations: style.priceVariations || [], variationLabel: style.variationLabel || 'Select Length' };
                                confirmLeave(() => {
                                  initialEditingStyleRef.current = JSON.parse(JSON.stringify(styleWithDefaults));
                                  setEditingStyle(styleWithDefaults);
                                  setEditUseVariations(styleWithDefaults.priceVariations.length > 0);
                                });
                              }}
                              className="p-1.5 rounded-full text-blue-400 hover:bg-blue-500/10"
                              disabled={deletingStyle === style._id}
                            >
                              <Edit size={18} />
                            </button>
                            <button type="button" onClick={() => handleDeleteStyle(style._id)} className="p-1.5 rounded-full text-red-400 hover:bg-red-500/10" disabled={deletingStyle === style._id}>
                              {deletingStyle === style._id ? <span className="px-2 text-xs">Deleting...</span> : <Trash2 size={18} />}
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
            </div>
          ))}
        </div>
            )}
      </div>
        </>
      )}
    </div>
  )
} 