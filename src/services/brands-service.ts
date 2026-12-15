import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc, query, limit } from 'firebase/firestore'

import { db } from '../firebase/firebase-config'

import type { Brand, NewBrand } from '../types/entidades'
import { getCached, setCache, invalidateCache } from '../lib/firestore-cache'

const addBrand = async ( brand: NewBrand ): Promise<void> => {

  try {

    const docRef = doc(collection(db, 'brands'))

    await setDoc(docRef, {
      id: docRef.id,
      ...brand,
    })
    invalidateCache('brands')

  } catch (error) {
    console.error('Error creating brand:', error)
    throw error
  }
}

const getBrandById = async (brandId: string): Promise<Brand | undefined> => {
  try {
      const brandDoc = doc(db, 'brands', brandId)
      const snapshot = await getDoc(brandDoc)
      if( snapshot.exists() ) return { id: snapshot.id, ...snapshot.data() } as Brand
  } catch ( error ) {
      console.error('Error getting brand: ', error)
      throw error
  }
}

const getBrands = async (): Promise<Brand[]> => {
  const cached = getCached<Brand[]>('brands')
  if (cached) return cached
  try {
      const q = query(collection(db, 'brands'), limit(500))
      const snapshot = await getDocs(q)
      
      const data = snapshot.docs.map(
        doc => ({ id: doc.id, ...doc.data() } )) as Brand[]
      setCache('brands', data)
      return data
  } catch ( error ) {
      console.error('Error getting brands: ', error)
      throw error
  }
}

const updateBrand = async (brandId: string, updatedBrand: Partial<NewBrand>): Promise<void> => {
  try {
    await updateDoc(doc(db, 'brands', brandId), updatedBrand)
    invalidateCache('brands')
  } catch (error) {
    console.error('Error updating brand:', error)
    throw error
  }
}

const deleteBrand = async (brandId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'brands', brandId))
    invalidateCache('brands')
  } catch (error) {
    console.error('Error deleting brand:', error)
    throw error
  }
}

const migrateBrand = async (brand: Brand): Promise<void> => {
    try {
        await setDoc(doc(db, 'brands', brand.id), brand)  // 👈 usa el id existente
    } catch (error) {
        console.error('Error migrating brand:', error)
        throw error
    }
}

export { addBrand, getBrands, updateBrand, deleteBrand, getBrandById, migrateBrand }