import {
	collection,
	doc,
	getDoc,
	getDocs,
	setDoc,
	Timestamp,
	query,
	limit,
} from "firebase/firestore";
import { db } from "../firebase/firebase-config";
import type {
	EquipmentAvailability,
	EquipmentStatus,
	ActionBy,
} from "../types/entidades";
import { getCached, setCache, invalidateCache } from "../lib/firestore-cache";

const COLLECTION = "equipment_availability";

const getAvailability = async (
	internalTag: string,
): Promise<EquipmentAvailability | null> => {
	try {
		const snap = await getDoc(doc(db, COLLECTION, internalTag));
		if (snap.exists()) {
			return snap.data() as EquipmentAvailability;
		}
		return null;
	} catch (error) {
		console.error("Error getting availability:", error);
		return null;
	}
};

const getAllAvailability = async (): Promise<
	Map<string, EquipmentStatus>
> => {
	const cached = getCached<Map<string, EquipmentStatus>>("availability");
	if (cached) return cached;
	try {
		const q = query(collection(db, COLLECTION), limit(5000))
		const snapshot = await getDocs(q);
		const map = new Map<string, EquipmentStatus>();
		for (const docSnap of snapshot.docs) {
			const data = docSnap.data() as EquipmentAvailability;
			map.set(data.internalTag, data.status);
		}
		setCache("availability", map);
		return map;
	} catch (error) {
		console.error("Error getting all availability:", error);
		return new Map();
	}
};

const setAvailability = async (
	internalTag: string,
	status: EquipmentStatus,
	updatedBy: ActionBy,
): Promise<void> => {
	try {
		const ref = doc(db, COLLECTION, internalTag);
		const data = {
			internalTag,
			status,
			updatedAt: Timestamp.now(),
			updatedBy,
		};

		await setDoc(ref, data, { merge: true });
		invalidateCache("availability");
	} catch (error) {
		console.error("Error setting availability:", error);
		throw error;
	}
};

export { getAvailability, getAllAvailability, setAvailability };
