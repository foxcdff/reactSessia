import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import type { AppDispatch, RootState } from '../app/store'
import {
  useAddProductMutation,
  useGetCategoriesQuery,
} from '../features/products/productsApi'
import type { Product } from '../features/products/productsApi'
import { addCreatedProduct } from '../features/products/productsSlice'

const createProductSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Название должно содержать минимум 3 символа')
    .max(60, 'Название должно быть не длиннее 60 символов'),
  description: z
    .string()
    .trim()
    .min(20, 'Описание должно содержать минимум 20 символов'),
  price: z
    .number({ error: 'Введите корректную цену' })
    .positive('Цена должна быть больше 0'),
  category: z.string().min(1, 'Выберите категорию'),
  brand: z.string().trim().min(1, 'Укажите бренд'),
  thumbnail: z
    .string()
    .trim()
    .url('Введите корректную ссылку на изображение'),
})

type CreateProductForm = z.infer<typeof createProductSchema>

function CreateProductPage() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  const createdItems = useSelector(
    (state: RootState) => state.createdProducts.items
  )

  const { data: categories, isLoading: isCategoriesLoading } =
    useGetCategoriesQuery()
  const [addProduct, { isLoading }] = useAddProductMutation()
  const [submitError, setSubmitError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductForm>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      brand: '',
      thumbnail: '',
    },
  })

  const onSubmit = async (formData: CreateProductForm) => {
    setSubmitError('')

    try {
      const response = await addProduct(formData).unwrap()

      const hasDuplicateId = createdItems.some(
        (item) => item.id === response.id
      )
      const uniqueId = hasDuplicateId
        ? Math.max(...createdItems.map((item) => item.id), response.id) + 1
        : response.id

      const newProduct: Product = {
        id: uniqueId,
        title: response.title || formData.title,
        description: response.description || formData.description,
        price: response.price ?? formData.price,
        category: response.category || formData.category,
        brand: response.brand || formData.brand,
        thumbnail: response.thumbnail || formData.thumbnail,
        rating: response.rating ?? 5,
        stock: response.stock ?? 10,
        images: response.images?.length
          ? response.images
          : [formData.thumbnail],
      }

      dispatch(addCreatedProduct(newProduct))

      navigate(`/products/${newProduct.id}`, {
        state: { createdMessage: 'Товар успешно создан!' },
      })
    } catch {
      setSubmitError('Не удалось создать товар. Попробуйте ещё раз')
    }
  }

  return (
    <div className="container">
      <Link to="/">← Вернуться в магазин</Link>

      <div className="form-card">
        <h1>Добавить товар</h1>

        <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-field">
            <label htmlFor="title">Название</label>
            <input
              id="title"
              type="text"
              placeholder="Например, Беспроводные наушники"
              {...register('title')}
            />
            {errors.title && (
              <p className="field-error">{errors.title.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="description">Описание</label>
            <textarea
              id="description"
              rows={4}
              placeholder="Подробное описание товара (минимум 20 символов)"
              {...register('description')}
            />
            {errors.description && (
              <p className="field-error">{errors.description.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="price">Цена ($)</label>
            <input
              id="price"
              type="number"
              step="0.01"
              placeholder="99.99"
              {...register('price', { valueAsNumber: true })}
            />
            {errors.price && (
              <p className="field-error">{errors.price.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="category">Категория</label>
            <select
              id="category"
              disabled={isCategoriesLoading}
              {...register('category')}
            >
              <option value="">
                {isCategoriesLoading
                  ? 'Загрузка категорий...'
                  : 'Выберите категорию'}
              </option>
              {categories?.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="field-error">{errors.category.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="brand">Бренд</label>
            <input
              id="brand"
              type="text"
              placeholder="Например, Sony"
              {...register('brand')}
            />
            {errors.brand && (
              <p className="field-error">{errors.brand.message}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="thumbnail">Ссылка на изображение</label>
            <input
              id="thumbnail"
              type="url"
              placeholder="https://example.com/image.jpg"
              {...register('thumbnail')}
            />
            {errors.thumbnail && (
              <p className="field-error">{errors.thumbnail.message}</p>
            )}
          </div>

          {submitError && <p className="form-error">{submitError}</p>}

          <button type="submit" disabled={isLoading || isSubmitting}>
            {isLoading || isSubmitting ? 'Создание...' : 'Создать товар'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateProductPage
