import { FormEvent, useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import {
  ArrowLeft, BarChart3, Box, ChevronRight, ClipboardList, LayoutDashboard,
  Menu as MenuIcon, Package, Settings, Store, Users, X,
} from "lucide-react";
import {
  createCategory, createProduct, deleteCategory, deleteProduct, getCustomerDetail,
  getCustomers, getDashboard, getReport, getAdminOrder, getSettings, listAdminOrders,
  setProductAvailability, updateCategory, updateOrderStatus, updateProduct, updateSettings,
} from "../services/admin";
import { request } from "../services/http";

const statusLabels: Record<string, string> = {
  pending: "Pendente", confirmed: "Confirmado", preparing: "Em preparação",
  ready: "Pronto", out_for_delivery: "Saiu para entrega", completed: "Concluído", cancelled: "Cancelado",
};
const statusOptions = Object.entries(statusLabels);
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dateTime = (value: string) => new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function useAsyncLoad<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    loader().then((value) => active && setData(value)).catch((e) => active && setError(e instanceof Error ? e.message : "Erro ao carregar.")).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, deps);
  return { data, setData, loading, error };
}

export default function Admin() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [storeOpen, setStoreOpen] = useState(true);
  useEffect(() => { getSettings().then((settings) => setStoreOpen(settings.acceptingOrders !== false)).catch(() => setStoreOpen(true)); }, []);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 3200); };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-mark">J&D</div>
          <div><strong>João e Du</strong><span>Painel administrativo</span></div>
          <button className="admin-icon-button sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X /></button>
        </div>
        <nav className="admin-nav" onClick={() => setMenuOpen(false)}>
          <NavLink to="/admin" end><LayoutDashboard />Visão geral</NavLink>
          <NavLink to="/admin/pedidos"><ClipboardList />Pedidos</NavLink>
          <NavLink to="/admin/produtos"><Package />Produtos</NavLink>
          <NavLink to="/admin/categorias"><Box />Categorias</NavLink>
          <NavLink to="/admin/clientes"><Users />Clientes</NavLink>
          <NavLink to="/admin/relatorios"><BarChart3 />Relatórios</NavLink>
          <NavLink to="/admin/configuracoes"><Settings />Configurações</NavLink>
        </nav>
        <a className="admin-back" href="/" ><ArrowLeft />Voltar ao site</a>
      </aside>
      {menuOpen && <button className="admin-backdrop" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button className="admin-icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><MenuIcon /></button>
          <div><span className="admin-kicker">Operação</span><strong>Painel administrativo</strong></div>
          <div className="admin-open-state"><span className={storeOpen ? "" : "closed"} />{storeOpen ? "Loja aberta" : "Loja fechada"}</div>
        </header>
        <main className="admin-content">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="pedidos" element={<Orders notify={notify} />} />
            <Route path="produtos" element={<Products notify={notify} />} />
            <Route path="categorias" element={<Categories notify={notify} />} />
            <Route path="clientes" element={<Customers />} />
            <Route path="relatorios" element={<Reports />} />
            <Route path="configuracoes" element={<SettingsPage notify={notify} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
      {toast && <div className="admin-toast">{toast}</div>}
    </div>
  );
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="admin-page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function LoadState({ loading, error }: { loading: boolean; error: string }) {
  if (loading) return <div className="admin-loading"><span />Carregando dados...</div>;
  if (error) return <div className="admin-error">{error}</div>;
  return null;
}

function Overview() {
  const { data, loading, error } = useAsyncLoad(() => getDashboard());
  if (loading || error) return <><PageHeader title="Visão geral" subtitle="Resumo operacional do estabelecimento" /><LoadState loading={loading} error={error} /></>;
  const cards = data.cards;
  const maxWeek = Math.max(...data.week.map((d: any) => d.count), 1);
  return (
    <>
      <PageHeader title="Visão geral" subtitle="Resumo operacional do estabelecimento" />
      <section className="admin-kpi-grid">
        <Kpi label="Pedidos hoje" value={cards.todayOrders} />
        <Kpi label="Pendentes" value={cards.pending} tone="yellow" />
        <Kpi label="Confirmados" value={cards.confirmed} />
        <Kpi label="Em preparação" value={cards.preparing} />
        <Kpi label="Concluídos" value={cards.completed} tone="green" />
        <Kpi label="Ticket médio" value={money(cards.averageTicket)} />
      </section>
      <section className="admin-overview-grid">
        <div className="admin-panel chart-panel">
          <PanelTitle title="Pedidos dos últimos 7 dias" />
          <div className="bar-chart">
            {data.week.map((day: any) => <div className="bar-column" key={day.date}><div className="bar-value">{day.count}</div><div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max((day.count / maxWeek) * 100, 5)}%` }} /></div><span>{day.label}</span></div>)}
          </div>
        </div>
        <div className="admin-panel">
          <PanelTitle title="Mais vendidos" />
          <div className="rank-list">
            {data.topProducts.map((item: any, index: number) => <div className="rank-item" key={item.name}><span>{index + 1}</span><strong>{item.name}</strong><b>{item.quantity}</b></div>)}
            {!data.topProducts.length && <EmptyText text="Nenhuma venda registrada." />}
          </div>
        </div>
      </section>
      <section className="admin-overview-grid lower">
        <div className="admin-panel">
          <PanelTitle title="Pedidos recentes" />
          <RecentOrders orders={data.recentOrders} />
        </div>
        <div className="admin-panel">
          <PanelTitle title="Distribuição por status" />
          <div className="status-distribution">
            {data.statusDistribution.map((item: any) => <div key={item.status}><span className={`status-dot status-${item.status}`} /><strong>{statusLabels[item.status]}</strong><b>{item.count}</b></div>)}
          </div>
        </div>
      </section>
    </>
  );
}

function Kpi({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return <div className={`admin-kpi ${tone ? `tone-${tone}` : ""}`}><span>{label}</span><strong>{value}</strong></div>;
}
function PanelTitle({ title }: { title: string }) { return <div className="admin-panel-title"><h2>{title}</h2></div>; }
function EmptyText({ text }: { text: string }) { return <div className="admin-empty">{text}</div>; }

function RecentOrders({ orders }: { orders: any[] }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Status</th><th>Total</th></tr></thead><tbody>
    {orders.map((order) => <tr key={order.id}><td>#{order.id.slice(0, 8).toUpperCase()}</td><td>{order.customerName}</td><td><span className={`status-pill status-${order.status}`}>{statusLabels[order.status]}</span></td><td>{money(order.total)}</td></tr>)}
  </tbody></table>{!orders.length && <EmptyText text="Nenhum pedido encontrado." />}</div>;
}

function Orders({ notify }: { notify: (message: string) => void }) {
  const [filters, setFilters] = useState({ status: "", dateFrom: "", dateTo: "", number: "", customerName: "", page: 1, limit: 20 });
  const [refresh, setRefresh] = useState(0);
  const [selected, setSelected] = useState<any>(null);
  const { data, loading, error } = useAsyncLoad(() => listAdminOrders(filters), [filters.status, filters.dateFrom, filters.dateTo, filters.number, filters.customerName, filters.page, refresh]);
  useEffect(() => { const timer = window.setInterval(() => setRefresh((value) => value + 1), 30000); return () => window.clearInterval(timer); }, []);

  const openOrder = async (id: string) => { try { setSelected(await getAdminOrder(id)); } catch (e) { notify(e instanceof Error ? e.message : "Erro ao abrir pedido."); } };
  const changeStatus = async (status: string) => {
    if (!selected) return;
    if (selected.status === "completed" || selected.status === "cancelled") return notify("Pedidos concluídos ou cancelados não podem ser alterados.");
    try { const updated = await updateOrderStatus(selected.id, status); setSelected(updated); setRefresh((value) => value + 1); notify("Status atualizado."); } catch (e) { notify(e instanceof Error ? e.message : "Erro ao atualizar status."); }
  };

  return <>
    <PageHeader title="Pedidos" subtitle="Acompanhe e atualize os pedidos em andamento" />
    <div className="admin-filter-bar">
      <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}><option value="">Todos os status</option>{statusOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
      <input type="date" value={filters.dateFrom} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value, page: 1 })} aria-label="Data inicial" />
      <input type="date" value={filters.dateTo} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value, page: 1 })} aria-label="Data final" />
      <input placeholder="Número do pedido" value={filters.number} onChange={(e) => setFilters({ ...filters, number: e.target.value, page: 1 })} />
      <input placeholder="Nome do cliente" value={filters.customerName} onChange={(e) => setFilters({ ...filters, customerName: e.target.value, page: 1 })} />
    </div>
    <LoadState loading={loading} error={error} />
    {!loading && !error && <div className="admin-panel admin-table-wrap"><table className="admin-table admin-orders-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Total</th><th>Status</th><th /></tr></thead><tbody>
      {data?.data.map((order: any) => <tr className={order.status === "pending" ? "pending-row" : ""} key={order.id}><td>#{order.id.slice(0, 8).toUpperCase()}</td><td><strong>{order.customer.name}</strong><small>{order.customer.phone}</small></td><td>{dateTime(order.createdAt)}</td><td>{money(order.total)}</td><td><span className={`status-pill status-${order.status}`}>{statusLabels[order.status]}</span></td><td><button className="admin-icon-button" onClick={() => openOrder(order.id)} aria-label="Abrir pedido"><ChevronRight /></button></td></tr>)}
    </tbody></table>{!data?.data.length && <EmptyText text="Nenhum pedido encontrado." />}</div>}
    {data?.meta && <Pagination meta={data.meta} onPage={(page) => setFilters({ ...filters, page })} />}
    {selected && <OrderDrawer order={selected} onClose={() => setSelected(null)} onStatus={changeStatus} />}
  </>;
}

function Pagination({ meta, onPage }: { meta: any; onPage: (page: number) => void }) {
  return <div className="admin-pagination"><button disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Anterior</button><span>Página {meta.page} de {meta.totalPages || 1}</span><button disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>Próxima</button></div>;
}

function OrderDrawer({ order, onClose, onStatus }: { order: any; onClose: () => void; onStatus: (status: string) => void }) {
  return <><button className="admin-drawer-backdrop" onClick={onClose} aria-label="Fechar detalhes" /><aside className="admin-drawer">
    <div className="admin-drawer-header"><div><span>Pedido #{order.id.slice(0, 8).toUpperCase()}</span><h2>{statusLabels[order.status]}</h2></div><button className="admin-icon-button" onClick={onClose}><X /></button></div>
    <div className="admin-drawer-body">
      <section><h3>Cliente</h3><dl className="admin-details"><dt>Nome</dt><dd>{order.customer.name}</dd><dt>Telefone</dt><dd>{order.customer.phone}</dd><dt>Pagamento</dt><dd>{order.paymentMethod}</dd></dl></section>
      <section><h3>Entrega</h3><p>{order.fulfillmentType === "delivery" ? "Entrega" : "Retirada"}</p>{order.address && <p>{order.address.street}, {order.address.number} - {order.address.neighborhood}{order.address.complement ? `, ${order.address.complement}` : ""}{order.address.reference ? ` (${order.address.reference})` : ""}</p>}<p className="admin-notes">Observações: {order.notes || "Nenhuma"}</p></section>
      <section><h3>Itens</h3><div className="order-items">{order.items.map((item: any) => <div key={item.productId}><div><strong>{item.productName}</strong><small>{item.quantity} × {money(item.unitPrice)}</small></div><b>{money(item.subtotal)}</b></div>)}</div></section>
      <section className="order-totals"><div><span>Subtotal</span><b>{money(order.subtotal)}</b></div><div><span>Taxa de entrega</span><b>{money(order.deliveryFee)}</b></div><div className="grand-total"><span>Total</span><b>{money(order.total)}</b></div></section>
      <section><h3>Atualizar status</h3><div className="status-actions">{statusOptions.map(([value, label]) => <button key={value} disabled={order.status === value || order.status === "completed" || order.status === "cancelled"} onClick={() => onStatus(value)} className={order.status === value ? "active" : ""}>{label}</button>)}</div></section>
    </div>
  </aside></>;
}

function Products({ notify }: { notify: (message: string) => void }) {
  const [categories, setCategories] = useState<any[]>([]);
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<any>(null);
  const { data: products, loading, error } = useAsyncLoad(() => request<any[]>("/products"), [reload]);
  useEffect(() => { request<any[]>("/categories").then(setCategories).catch(() => setCategories([])); }, []);
  const remove = async (product: any) => { if (!window.confirm(`Excluir "${product.name}"?`)) return; try { await deleteProduct(product.id); setReload((v) => v + 1); notify("Produto excluído."); } catch (e) { notify(e instanceof Error ? e.message : "Não foi possível excluir."); } };
  const toggle = async (product: any) => { try { await setProductAvailability(product.id, !product.available); setReload((v) => v + 1); notify(product.available ? "Produto indisponível." : "Produto disponível."); } catch (e) { notify(e instanceof Error ? e.message : "Erro ao alterar disponibilidade."); } };
  return <>
    <PageHeader title="Produtos" subtitle="Gerencie o cardápio e a disponibilidade" action={<button className="admin-primary" onClick={() => setEditing({})}>Novo produto</button>} />
    <LoadState loading={loading} error={error} />
    {!loading && !error && <div className="admin-product-grid">{products?.map((product: any) => <article className="admin-product-card" key={product.id}><div className="product-thumb">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <Store />}</div><div className="product-card-body"><div className="product-card-title"><strong>{product.name}</strong><span className={product.available ? "available" : "unavailable"}>{product.available ? "Disponível" : "Indisponível"}</span></div><p>{product.description || "Sem descrição"}</p><b>{money(product.price)}</b></div><div className="product-card-actions"><button onClick={() => setEditing(product)}>Editar</button><button onClick={() => toggle(product)}>{product.available ? "Desativar" : "Ativar"}</button><button className="danger" onClick={() => remove(product)}>Excluir</button></div></article>)}</div>}
    {!loading && !error && !products?.length && <EmptyText text="Nenhum produto cadastrado." />}
    {editing && <ProductModal product={editing} categories={categories} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setReload((v) => v + 1); notify("Produto salvo."); }} />}
  </>;
}

function ProductModal({ product, categories, onClose, onSaved }: { product: any; categories: any[]; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: product.name ?? "", description: product.description ?? "", price: product.price ?? "", imageUrl: product.imageUrl ?? "", categoryId: product.categoryId ?? categories[0]?.id ?? "", available: product.available ?? true, featured: product.featured ?? false });
  const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const submit = async (event: FormEvent) => { event.preventDefault(); setSaving(true); setError(""); try { const body = { ...form, price: Number(form.price), imageUrl: form.imageUrl || null }; product.id ? await updateProduct(product.id, body) : await createProduct(body); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Erro ao salvar produto."); } finally { setSaving(false); } };
  return <Modal title={product.id ? "Editar produto" : "Novo produto"} onClose={onClose}><form className="admin-form" onSubmit={submit}>{error && <div className="admin-error">{error}</div>}<Field label="Nome"><input required maxLength={150} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Descrição"><textarea maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field><div className="form-grid"><Field label="Preço (R$)"><input required type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field><Field label="Categoria"><select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></Field></div><Field label="Imagem (URL ou caminho)"><input value={form.imageUrl} placeholder="/img/produto.jpg" onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field><label className="admin-check"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Disponível para compra</label><div className="admin-form-actions"><button type="button" onClick={onClose}>Cancelar</button><button className="admin-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar produto"}</button></div></form></Modal>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="admin-field"><span>{label}</span>{children}</label>; }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <><button className="admin-modal-backdrop" onClick={onClose} aria-label="Fechar" /><div className="admin-modal"><div className="admin-modal-header"><h2>{title}</h2><button className="admin-icon-button" onClick={onClose}><X /></button></div>{children}</div></>; }

function Categories({ notify }: { notify: (message: string) => void }) {
  const [reload, setReload] = useState(0); const [editing, setEditing] = useState<any>(null);
  const { data: categories, loading, error } = useAsyncLoad(() => request<any[]>("/categories"), [reload]);
  const remove = async (category: any) => { if (!window.confirm(`Excluir "${category.name}"?`)) return; try { await deleteCategory(category.id); setReload((v) => v + 1); notify("Categoria excluída."); } catch (e) { notify(e instanceof Error ? e.message : "Não foi possível excluir."); } };
  return <><PageHeader title="Categorias" subtitle="Organize as seções do cardápio" action={<button className="admin-primary" onClick={() => setEditing({})}>Nova categoria</button>} /><LoadState loading={loading} error={error} />{!loading && !error && <div className="admin-panel"><table className="admin-table"><thead><tr><th>Categoria</th><th>Ordem</th><th>Produtos</th><th /></tr></thead><tbody>{categories?.map((category: any) => <tr key={category.id}><td><strong>{category.name}</strong>{category.description && <small>{category.description}</small>}</td><td>{category.order ?? 0}</td><td>{category.productCount ?? 0}</td><td className="table-actions"><button onClick={() => setEditing(category)}>Editar</button><button className="danger" onClick={() => remove(category)}>Excluir</button></td></tr>)}</tbody></table></div>}{editing && <CategoryModal category={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setReload((v) => v + 1); notify("Categoria salva."); }} />}</>;
}

function CategoryModal({ category, onClose, onSaved }: { category: any; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: category.name ?? "", description: category.description ?? "", order: category.order ?? 0 }); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const submit = async (event: FormEvent) => { event.preventDefault(); setSaving(true); setError(""); try { category.id ? await updateCategory(category.id, { ...form, order: Number(form.order) }) : await createCategory({ ...form, order: Number(form.order) }); onSaved(); } catch (e) { setError(e instanceof Error ? e.message : "Erro ao salvar categoria."); } finally { setSaving(false); } };
  return <Modal title={category.id ? "Editar categoria" : "Nova categoria"} onClose={onClose}><form className="admin-form" onSubmit={submit}>{error && <div className="admin-error">{error}</div>}<Field label="Nome"><input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Descrição"><textarea maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field><Field label="Ordem de exibição"><input type="number" min="0" max="9999" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></Field><div className="admin-form-actions"><button type="button" onClick={onClose}>Cancelar</button><button className="admin-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar categoria"}</button></div></form></Modal>;
}

function Customers() {
  const [search, setSearch] = useState(""); const [page, setPage] = useState(1); const [selected, setSelected] = useState<any>(null);
  const { data, loading, error } = useAsyncLoad(() => getCustomers({ search, page, limit: 20 }), [search, page]);
  const open = async (customer: any) => { try { setSelected(await getCustomerDetail(customer.phone)); } catch (e) { setSelected(null); } };
  return <><PageHeader title="Clientes" subtitle="Consulte dados e histórico de compras" /><div className="admin-filter-bar"><input placeholder="Buscar por nome ou telefone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div><LoadState loading={loading} error={error} />{!loading && !error && <div className="admin-panel"><table className="admin-table"><thead><tr><th>Cliente</th><th>Telefone</th><th>Pedidos</th><th>Total gasto</th><th>Última compra</th><th /></tr></thead><tbody>{data?.data.map((customer: any) => <tr key={customer.id}><td><strong>{customer.name}</strong></td><td>{customer.phone}</td><td>{customer.orderCount}</td><td>{money(customer.totalSpent)}</td><td>{dateTime(customer.lastOrderAt)}</td><td><button className="admin-icon-button" onClick={() => open(customer)}><ChevronRight /></button></td></tr>)}</tbody></table>{!data?.data.length && <EmptyText text="Nenhum cliente encontrado." />}</div>}{data?.meta && <Pagination meta={data.meta} onPage={setPage} />}{selected && <Modal title={selected.name} onClose={() => setSelected(null)}><div className="customer-detail"><dl className="admin-details"><dt>Telefone</dt><dd>{selected.phone}</dd><dt>Pedidos</dt><dd>{selected.orderCount}</dd><dt>Total gasto</dt><dd>{money(selected.totalSpent)}</dd></dl><h3>Histórico de compras</h3>{selected.orders.map((order: any) => <div className="customer-order" key={order.id}><div><strong>#{order.id.slice(0, 8).toUpperCase()}</strong><span>{dateTime(order.createdAt)}</span></div><b>{money(order.total)}</b><span className={`status-pill status-${order.status}`}>{statusLabels[order.status]}</span></div>)}</div></Modal>}</>;
}

function Reports() {
  const [dateFrom, setDateFrom] = useState(""); const [dateTo, setDateTo] = useState("");
  const { data, loading, error } = useAsyncLoad(() => getReport(dateFrom || undefined, dateTo || undefined), [dateFrom, dateTo]);
  const exportCsv = () => { if (!data) return; const rows = [["Produto", "Quantidade"], ...data.topProducts.map((item: any) => [item.name, item.quantity]), ["", ""], ["Indicador", "Valor"], ["Pedidos", data.totals.orders], ["Ticket médio", data.totals.averageTicket], ["Receita", data.totals.revenue]]; const csv = rows.map((row) => row.map((cell: string | number) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "relatorio-lanchonete.csv"; link.click(); URL.revokeObjectURL(url); };
  return <><PageHeader title="Relatórios" subtitle="Análise de vendas e movimento" action={<button className="admin-primary" onClick={exportCsv}>Exportar CSV</button>} /><div className="admin-filter-bar"><input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /><input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></div><LoadState loading={loading} error={error} />{!loading && !error && data && <><section className="admin-kpi-grid"><Kpi label="Pedidos" value={data.totals.orders} /><Kpi label="Ticket médio" value={money(data.totals.averageTicket)} /><Kpi label="Receita" value={money(data.totals.revenue)} /><Kpi label="Cancelados" value={data.totals.cancellationCount} /></section><section className="admin-overview-grid"><div className="admin-panel"><PanelTitle title="Produtos mais vendidos" /><div className="rank-list">{data.topProducts.map((item: any, index: number) => <div className="rank-item" key={item.name}><span>{index + 1}</span><strong>{item.name}</strong><b>{item.quantity}</b></div>)}</div></div><div className="admin-panel"><PanelTitle title="Produtos menos vendidos" /><div className="rank-list">{data.leastProducts.map((item: any) => <div className="rank-item" key={item.name}><span>•</span><strong>{item.name}</strong><b>{item.quantity}</b></div>)}</div></div></section><section className="admin-panel report-comparison"><PanelTitle title="Comparação com período anterior" /><div className="comparison-grid"><div><span>Pedidos</span><strong>{data.comparison.orders.toFixed(1)}%</strong><small>{data.comparison.previousOrders} no período anterior</small></div><div><span>Receita</span><strong>{data.comparison.revenue.toFixed(1)}%</strong><small>{money(data.comparison.previousRevenue)} no período anterior</small></div><div><span>Dia de maior movimento</span><strong>{data.busiestDay ? new Date(`${data.busiestDay.date}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "—"}</strong><small>{data.busiestDay ? `${data.busiestDay.count} pedidos` : "Sem vendas"}</small></div></div></section></>}</>;
}

function SettingsPage({ notify }: { notify: (message: string) => void }) {
  const { data, loading, error, setData } = useAsyncLoad(() => getSettings());
  const [form, setForm] = useState<any>(null); const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setForm({ ...data, deliveryFee: data.deliveryFee ?? "", minOrder: data.minOrder ?? "", openingHours: data.openingHours ?? [] }); }, [data]);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!form) return; setSaving(true); try { const body = { ...form, deliveryFee: form.deliveryFee === "" ? null : Number(form.deliveryFee), minOrder: form.minOrder === "" ? null : Number(form.minOrder) }; const updated = await updateSettings(body); setData(updated); setForm(updated); notify("Configurações salvas."); } catch (e) { notify(e instanceof Error ? e.message : "Erro ao salvar configurações."); } finally { setSaving(false); } };
  const setHours = (index: number, field: string, value: string) => setForm((current: any) => ({ ...current, openingHours: current.openingHours.map((item: any, i: number) => i === index ? { ...item, [field]: value } : item) }));
  return <><PageHeader title="Configurações" subtitle="Dados e regras da lanchonete" /><LoadState loading={loading} error={error} />{form && <form className="admin-settings" onSubmit={submit}><section className="admin-panel"><h2>Informações gerais</h2><div className="form-grid"><Field label="Nome da lanchonete"><input required value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Cidade"><input value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field></div><Field label="Descrição"><textarea value={form.tagline ?? ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></Field><Field label="Endereço"><input value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field><div className="form-grid"><Field label="Telefone"><input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field><Field label="WhatsApp"><input value={form.whatsapp ?? ""} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></Field></div></section><section className="admin-panel"><h2>Pedidos e funcionamento</h2><div className="form-grid"><Field label="Taxa de entrega (R$)"><input type="number" min="0" step="0.01" value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })} /></Field><Field label="Pedido mínimo (R$)"><input type="number" min="0" step="0.01" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} /></Field></div><div className="form-grid"><label className="admin-check"><input type="checkbox" checked={form.acceptingOrders ?? true} onChange={(e) => setForm({ ...form, acceptingOrders: e.target.checked })} /> Aceitar pedidos no site</label><label className="admin-check"><input type="checkbox" checked={form.fulfillment?.pickup ?? true} onChange={(e) => setForm({ ...form, fulfillment: { ...form.fulfillment, pickup: e.target.checked } })} /> Permitir retirada</label><label className="admin-check"><input type="checkbox" checked={form.fulfillment?.delivery ?? true} onChange={(e) => setForm({ ...form, fulfillment: { ...form.fulfillment, delivery: e.target.checked } })} /> Permitir entrega</label></div></section><section className="admin-panel"><h2>Horários de funcionamento</h2>{form.openingHours?.map((item: any, index: number) => <div className="hours-row" key={index}><input value={item.days} onChange={(e) => setHours(index, "days", e.target.value)} /><input value={item.hours} onChange={(e) => setHours(index, "hours", e.target.value)} /><button type="button" className="danger" onClick={() => setForm({ ...form, openingHours: form.openingHours.filter((_: any, i: number) => i !== index) })}>Remover</button></div>)}<button type="button" onClick={() => setForm({ ...form, openingHours: [...(form.openingHours || []), { days: "", hours: "" }] })}>Adicionar horário</button></section><div className="admin-form-actions sticky-actions"><button type="submit" className="admin-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar configurações"}</button></div></form>}</>;
}
