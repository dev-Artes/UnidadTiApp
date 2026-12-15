import {
	collection,
	deleteDoc,
	doc,
	getDocs,
	setDoc,
	updateDoc,
	query,
	limit,
} from "firebase/firestore";
import { db } from "../firebase/firebase-config";
import type { NewPrestamo, Prestamo, PrestamoStatus } from "../types/entidades";
import { getCached, setCache, invalidateCache } from "../lib/firestore-cache";

const addPrestamo = async (prestamo: NewPrestamo): Promise<void> => {
	try {
		const docRef = doc(collection(db, "loans"));
		await setDoc(docRef, {
			id: docRef.id,
			...prestamo,
		});
		invalidateCache("prestamos");
	} catch (error) {
		console.error("Error creating prestamo:", error);
		throw error;
	}
};

const getPrestamos = async (): Promise<Prestamo[]> => {
	const cached = getCached<Prestamo[]>("prestamos");
	if (cached) return cached;
	try {
		const q = query(collection(db, "loans"), limit(2000))
		const snapshot = await getDocs(q);
		const data = snapshot.docs.map(
			(doc) => ({ id: doc.id, ...doc.data() }) as Prestamo,
		);
		setCache("prestamos", data);
		return data;
	} catch (error) {
		console.error("Error getting prestamos: ", error);
		throw error;
	}
};

const deletePrestamo = async (prestamoId: string): Promise<void> => {
	try {
		await deleteDoc(doc(db, "loans", prestamoId));
		invalidateCache("prestamos");
	} catch (error) {
		console.error("Error deleting prestamo:", error);
		throw error;
	}
};

const updatePrestamoStatus = async (
	prestamoId: string,
	status: PrestamoStatus,
	extra?: { loanDate?: Date; returnDate?: Date },
): Promise<void> => {
	try {
		const updateData: Record<string, unknown> = { status };
		if (extra?.loanDate) updateData.loanDate = extra.loanDate;
		if (extra?.returnDate) updateData.returnDate = extra.returnDate;
		await updateDoc(doc(db, "loans", prestamoId), updateData);
		invalidateCache("prestamos");
	} catch (error) {
		console.error("Error updating prestamo status:", error);
		throw error;
	}
};

export { addPrestamo, deletePrestamo, getPrestamos, updatePrestamoStatus };
