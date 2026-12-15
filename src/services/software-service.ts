import { collection, deleteDoc, doc, getDocs, setDoc, updateDoc, query, limit } from 'firebase/firestore'
import { db } from '../firebase/firebase-config'
import type { Software, NewSoftware } from '../types/entidades'
import { getCached, setCache, invalidateCache } from '../lib/firestore-cache'

const addSoftware = async (software: NewSoftware): Promise<void> => {
    try {
        const docRef = doc(collection(db, 'software'))
        await setDoc(docRef, {
            id: docRef.id,
            ...software,
        })
        invalidateCache('software')
    } catch (error) {
        console.error('Error creating software:', error)
        throw error
    }
}

const getSoftware = async (): Promise<Software[]> => {
    const cached = getCached<Software[]>('software')
    if (cached) return cached
    try {
        const q = query(collection(db, 'software'), limit(500))
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Software))
        setCache('software', data)
        return data
    } catch (error) {
        console.error('Error getting software:', error)
        throw error
    }
}

const updateSoftware = async (softwareId: string, updated: Partial<Software>): Promise<void> => {
    try {
        await updateDoc(doc(db, 'software', softwareId), updated)
        invalidateCache('software')
    } catch (error) {
        console.error('Error updating software:', error)
        throw error
    }
}

const deleteSoftware = async (softwareId: string): Promise<void> => {
    try {
        await deleteDoc(doc(db, 'software', softwareId))
        invalidateCache('software')
    } catch (error) {
        console.error('Error deleting software:', error)
        throw error
    }
}

export { addSoftware, getSoftware, updateSoftware, deleteSoftware }