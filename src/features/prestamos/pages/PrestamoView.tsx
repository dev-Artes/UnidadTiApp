import { useMemo, useState } from "react";
import type { Timestamp } from "firebase/firestore";
import { Layout, StateHandler, Table } from "../../../components";
import { useAuth } from "../../../hooks/useAut";
import { setAvailability, updatePrestamoStatus } from "../../../services";
import { usePrestamo, type LoanHistoryRow } from "../hooks/";
import { headersTableConfig } from "../table.config";

type SortableField = "internalTag" | "fecha";

const formatDate = (timestamp?: Timestamp | null) => {
	if (!timestamp) return "—";
	const date = timestamp.toDate();
	return date.toLocaleDateString("es-AR", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});
};

const PrestamoView = () => {
	const { error, loading, rows, markReturned } = usePrestamo();
	const { user } = useAuth();
	const [filterTag, setFilterTag] = useState("");
	const [sortField, setSortField] = useState<SortableField | "">("");
	const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
	const [updatingId, setUpdatingId] = useState<string | null>(null);

	const availableTags = useMemo(() => {
		const tags = rows
			.map((row) => row.internalTag)
			.filter((tag) => tag && tag !== "-");
		return [...new Set(tags)].sort((a, b) => a.localeCompare(b));
	}, [rows]);

	const activeTag = availableTags.includes(filterTag) ? filterTag : "";

	const filteredRows = useMemo(() => {
		if (!activeTag) return rows;
		return rows.filter((row) => row.internalTag === activeTag);
	}, [rows, activeTag]);

	const handleSort = (field: string) => {
		if (field !== "internalTag" && field !== "fecha") return;
		if (sortField === field) {
			setSortDirection((d) => (d === "desc" ? "asc" : "desc"));
		} else {
			setSortField(field);
			setSortDirection("desc");
		}
	};

	const sortedRows = useMemo(() => {
		if (!sortField) return filteredRows;
		return [...filteredRows].sort((a, b) => {
			if (sortField === "fecha") {
				const diff = (a.fecha?.toMillis() ?? 0) - (b.fecha?.toMillis() ?? 0);
				return sortDirection === "desc" ? -diff : diff;
			}
			const comparison = a.internalTag.localeCompare(b.internalTag);
			return sortDirection === "desc" ? -comparison : comparison;
		});
	}, [filteredRows, sortField, sortDirection]);

	const handleReturn = async (item: LoanHistoryRow) => {
		const confirmed = window.confirm(
			`¿Marcar como devuelto el equipo "${item.internalTag}"?`,
		);
		if (!confirmed) return;

		setUpdatingId(item.id);
		try {
			await updatePrestamoStatus(item.id, "disponible", {
				returnDate: new Date(),
			});

			if (user && item.internalTag !== "-") {
				await setAvailability(item.internalTag, "disponible", {
					uid: user.uid,
					name: user.displayName ?? user.email ?? "Desconocido",
				});
			}

			markReturned(item.id);
		} catch (err) {
			console.error("Error al marcar devolución:", err);
			alert("Error al actualizar la devolución");
		} finally {
			setUpdatingId(null);
		}
	};

	const renderCell = (
		item: LoanHistoryRow,
		header: { id: string; label: string; field: keyof LoanHistoryRow | string },
	) => {
		if (header.field === "internalTag") return item.internalTag || "-";
		if (header.field === "usuario") return item.usuario || "-";
		if (header.field === "fecha") return formatDate(item.fecha);
		if (header.field === "marca") return item.marca || "-";
		if (header.field === "modelo") return item.modelo || "-";
		if (header.field === "nserie") return item.nserie || "-";
		if (header.field === "actions") {
			const isReturned = item.status === "disponible";
			return (
				<button
					type="button"
					onClick={() => handleReturn(item)}
					disabled={isReturned || updatingId === item.id}
					className={`px-2 py-1 rounded text-sm ${
						isReturned
							? "bg-gray-100 text-gray-400 cursor-not-allowed"
							: "bg-green-500 text-white hover:bg-green-600 disabled:opacity-50"
					}`}
				>
					{updatingId === item.id ? "..." : isReturned ? "Devuelto" : "Devolver"}
				</button>
			);
		}
	};

	return (
		<Layout>
			<div className="max-w-7xl mx-auto px-4">
				<div className="flex justify-between items-center gap-4">
					<h2 className="text-2xl font-bold mb-4">Historial de préstamos</h2>
					<div className="flex items-center gap-2">
						<label htmlFor="loan-tag-filter" className="text-sm text-gray-600">
							Etiqueta:
						</label>
						<div className="relative">
							<select
								id="loan-tag-filter"
								value={activeTag}
								onChange={(e) => setFilterTag(e.target.value)}
								className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg bg-white
									focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition cursor-pointer"
							>
								<option value="">Todas las etiquetas</option>
								{availableTags.map((tag) => (
									<option key={tag} value={tag}>{tag}</option>
								))}
							</select>
							<div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
								<svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
								</svg>
							</div>
						</div>
					</div>
				</div>
				<div className="bg-white p-6 shadow rounded">
					<StateHandler loading={loading} error={error}>
						<Table
							data={sortedRows}
							headers={headersTableConfig.headers}
							renderCellContent={renderCell}
							sortField={sortField}
							sortDirection={sortDirection}
							onSort={handleSort}
						/>
					</StateHandler>
				</div>
			</div>
		</Layout>
	);
};

export default PrestamoView;
