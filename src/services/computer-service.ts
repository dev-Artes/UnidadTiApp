import {
  doc, addDoc, getDoc, getDocs,
  updateDoc, deleteDoc, collection,
  Timestamp,
  setDoc,
  query, limit
} from 'firebase/firestore'

import { db } from '../firebase/firebase-config'
import type { ActionBy, Computer, Reassignment } from '../types/entidades'
import { getCached, setCache, invalidateCache } from '../lib/firestore-cache'

const addComputer = async (computer: Omit<Computer, 'id'>): Promise<void> => {
  try {
    const docRef = await addDoc(collection(db, 'computers'), computer)
    console.log(`Computer created with id: ${docRef.id}`)
    invalidateCache('computers')
  } catch (error) {
    console.error('Error creating computer:', error)
    throw error
  }
}

// en computer-service.ts
const migrateComputer = async (computer: Computer): Promise<void> => {
    try {
        const { id, ...rest } = computer
        const docRef = doc(collection(db, 'computers'))
        await setDoc(docRef, {
          id:docRef.id,
          ...rest
        })
    } catch (error) {
        console.error('Error migrating computer:', error)
        throw error
    }
}

const getComputerById = async (computerId: string): Promise<Computer | undefined> => {
  try {
    const computerDoc = doc(db, 'computers', computerId)
    const snapshot = await getDoc(computerDoc)
    if (snapshot.exists()) return { id: snapshot.id, ...snapshot.data() } as Computer
  } catch (error) {
    console.error('Error getting computer by id:', error)
    throw error
  }
}

const getComputers = async (): Promise<Computer[]> => {
  const cached = getCached<Computer[]>('computers')
  if (cached) return cached
  try {
    const q = query(collection(db, 'computers'), limit(2000))
    const snapshot = await getDocs(q)
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Computer))
    setCache('computers', data)
    return data
  } catch (error) {
    console.error('Error getting computers:', error)
    throw error
  }
}

const updateComputer = async (computerId: string, updatedComputer: Partial<Computer>): Promise<void> => {
  try {
    await updateDoc(doc(db, 'computers', computerId), updatedComputer)
    invalidateCache('computers')
  } catch (error) {
    console.error('Error updating computer:', error)
    throw error
  }
}

const deleteComputer = async (computerId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'computers', computerId))
    invalidateCache('computers')
  } catch (error) {
    console.error('Error deleting computer:', error)
    throw error
  }
}

const reassignComputer = async (
    computerId: string,
    newUserName: string,
    updatedBy: ActionBy
): Promise<void> => {
    try {
        const computer = await getComputerById(computerId)
        if (!computer) throw new Error(`Computer ${computerId} not found`)

        const newReassignment: Reassignment = {
            id: doc(collection(db, '_')).id,
            previousUser: computer.assignedTo ?? 'Sin asignaciones previas',
            updated_at: Timestamp.now(),
            updated_by: updatedBy
        }

        await updateComputer(computerId, {
            assignedTo: newUserName,
            reassignments: [...(computer.reassignments ?? []), newReassignment]
        })
    } catch (error) {
        console.error('Error reassigning computer:', error)
        throw error
    }
}

export { addComputer, getComputers, updateComputer, deleteComputer, getComputerById, reassignComputer, migrateComputer }