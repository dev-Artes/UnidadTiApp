import { useEffect, useState } from "react";
import type { Timestamp } from "firebase/firestore";
import { getComputers } from "../../../services";
import type { Computer } from "../../../types/entidades";

export interface LoanHistoryRow {
	id: string;
	internalTag: string;
	usuario: string;
	fecha: Timestamp | null;
	marca: string;
	modelo: string;
	nserie: string;
}

const getMillis = (timestamp?: Timestamp | null) => timestamp?.toMillis?.() ?? 0;

const buildRows = (computer: Computer): LoanHistoryRow[] => {
	const reassignments = [...(computer.reassignments ?? [])].sort(
		(a, b) => getMillis(a.updated_at) - getMillis(b.updated_at),
	);

	if (reassignments.length === 0) return [];

	const base = {
		internalTag: computer.internalTag || "-",
		marca: computer.brand?.name || "-",
		modelo: computer.model || "-",
		nserie: computer.serialNumber || "-",
	};
	const idPrefix = computer.id || computer.internalTag || "computer";

	return [
		{
			...base,
			id: `${idPrefix}-initial`,
			usuario: reassignments[0].previousUser || "-",
			fecha: computer.created_at ?? null,
		},
		...reassignments.map((reassignment, index) => ({
			...base,
			id: `${idPrefix}-${reassignment.id || index}`,
			usuario: reassignments[index + 1]?.previousUser || computer.assignedTo || "-",
			fecha: reassignment.updated_at ?? null,
		})),
	];
};

export const usePrestamo = () => {
	const [rows, setRows] = useState<LoanHistoryRow[]>([]);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const computers = await getComputers();
				setRows(computers.flatMap(buildRows));
			} catch (_err) {
				setError("Error loading prestamos");
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	return { rows, error, loading };
};
