import { useEffect, useState } from "react";
import type { Timestamp } from "firebase/firestore";
import { getPrestamos } from "../../../services";
import type { Prestamo, PrestamoStatus } from "../../../types/entidades";

export interface LoanHistoryRow {
	id: string;
	internalTag: string;
	usuario: string;
	fecha: Timestamp | null;
	marca: string;
	modelo: string;
	nserie: string;
	status: PrestamoStatus;
}

const buildRow = (prestamo: Prestamo): LoanHistoryRow => ({
	id: prestamo.id,
	internalTag: prestamo.internalTag || prestamo.computer?.internalTag || "-",
	usuario: prestamo.assignedTo || "-",
	fecha: prestamo.created_at ?? null,
	marca: prestamo.computer?.brand?.name || "-",
	modelo: prestamo.computer?.model || "-",
	nserie: prestamo.computer?.serialNumber || "-",
	status: prestamo.status,
});

export const usePrestamo = () => {
	const [rows, setRows] = useState<LoanHistoryRow[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const prestamos = await getPrestamos();
				setRows(prestamos.map(buildRow));
			} catch (_err) {
				setError("Error loading prestamos");
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	const markReturned = (id: string) => {
		setRows((prev) =>
			prev.map((row) => (row.id === id ? { ...row, status: "disponible" } : row)),
		);
	};

	return { rows, error, loading, markReturned };
};
