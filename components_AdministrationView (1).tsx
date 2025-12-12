import React, { useState, useRef } from 'react';
import { Influencer, Platform, DeliveryStatus, InfluencerStatus } from '../types';
import { Search, Plus, MapPin, Truck, CheckCircle, Clock, Package, Edit, Trash2, X, Copy, ExternalLink, MessageCircle, UserCheck, UserX, AlertCircle, Instagram, Music2, Image as ImageIcon, Upload, AlertTriangle, Archive, RotateCcw, Save } from 'lucide-react';

interface Props {
  influencers: Influencer[];
  setInfluencers: React.Dispatch<React.SetStateAction<Influencer[]>>;
}

// Catálogo de Produtos
const PRODUCT_CATALOG = [
  "Kit Capilar Premium",
  "Sérum Facial Vitamina C",
  "Batom Matte Vermelho",
  "Hidratante Corporal",
  "Perfume Floral",
  "Paleta de Sombras"
];

// Mensagens Personalizadas por Status
const STATUS_MESSAGES: Record<DeliveryStatus, (name: string) => string> = {
  [DeliveryStatus.Separacao]: (name) => 
    `Oi ${name} 🥰 Que alegria! Seus produtos acabaram de entrar em separação 🚀 Eles estão sendo embalados com todo carinho pra você receber tudo perfeito! Assim que chegar, me avisa, tá? Assim eu já te passo o passo a passo, te coloco no grupo com as meninas e te ajudo em tudo pra deixar sua parceria ativa e incrível. 💜`,
  
  [DeliveryStatus.Enviado]: (name) => 
    `Oi ${name} 😍🥰 Boas notícias! Seus produtos já estão a caminho — o código de rastreio será enviado no seu e-mail 💌 Fica de olho por lá! Assim que o pedido chegar, me avisa, tá? É super importante pra eu ativar tua parceria e te mandar os materiais e orientações que vão te ajudar a começar com tudo. 🚀`,
  
  [DeliveryStatus.Entregue]: (name) => 
    `Oi ${name} 🤩 Que demais saber que seus produtos chegaram! 🥳 Agora começa a parte mais legal — vou te mandar o material completo com folder, briefing e te incluir no grupo com as meninas pra te acompanhar de pertinho 🥰 Não esquece de marcar a @altherbrasil e a @essence_merakibusiness nas postagens pra que a gente consiga acompanhar e validar tudo direitinho, tá? Assim eu já atualizo teu painel como “ativa” e seguimos com tudo! 💜`,
  
  [DeliveryStatus.Pendente]: (name) => 
    `Oi ${name}, tudo bem? 🌸 Vi que seu cadastro está com uma pendência em nosso sistema. Se precisar de ajuda para resolver, é só me chamar aqui!`
};

const AdministrationView: React.FC<Props> = ({ influencers, setInfluencers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showTrash, setShowTrash] = useState(false); // Estado para controlar a visualização da lixeira
  
  // Ref para input de arquivo
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const initialFormState: Partial<Influencer> = {
    name: '',
    handle: '',
    platform: Platform.Instagram,
    followers: 0,
    phone: '',
    profileImage: '',
    status: InfluencerStatus.Pending,
    deliveryStatus: DeliveryStatus.Pendente,
    notes: '',
    selectedProducts: [],
    isArchived: false,
    address: {
      cep: '',
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: '',
      complement: ''
    },
    goals: { storiesPerWeek: 1, feedPerWeek: 1 }
  };

  const [formData, setFormData] = useState<Partial<Influencer>>(initialFormState);

  // --- Lógica de KPIs (Contadores Reais - Logística) ---
  const kpiStats = {
    total: influencers.filter(i => !i.isArchived).length,
    delivered: influencers.filter(i => i.deliveryStatus === DeliveryStatus.Entregue && !i.isArchived).length,
    inSeparation: influencers.filter(i => i.deliveryStatus === DeliveryStatus.Separacao && !i.isArchived).length,
    pendingSystem: influencers.filter(i => i.status === InfluencerStatus.Pending && !i.isArchived).length,
    approved: influencers.filter(i => i.selectedProducts && i.selectedProducts.length > 0 && !i.isArchived).length
  };

  // --- Handlers ---

  const handleArchive = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!editingId) return;
    
    // Move para a Lixeira (Arquiva)
    setInfluencers(prev => prev.map(inf => {
        if (inf.id === editingId) {
            return { ...inf, isArchived: true };
        }
        return inf;
    }));
    handleCloseModal();
  };

  const handleRestore = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!editingId) return;

      // Restaura da Lixeira
      setInfluencers(prev => prev.map(inf => {
          if (inf.id === editingId) {
              return { ...inf, isArchived: false };
          }
          return inf;
      }));
      handleCloseModal();
  };

  const handlePermanentDelete = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!editingId) return;
    
    if (window.confirm(`ATENÇÃO: Deseja excluir ${formData.name} DEFINITIVAMENTE? Essa ação não pode ser desfeita.`)) {
        setInfluencers(prev => prev.filter(inf => inf.id !== editingId));
        handleCloseModal();
    }
  };

  const handleEdit = (influencer: Influencer, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingId(influencer.id);
    setFormData({
      ...influencer,
      // Garantir que address e goals existam
      address: influencer.address || initialFormState.address,
      goals: influencer.goals || initialFormState.goals
    });
    setIsModalOpen(true);
  };

  const handleContactWhatsApp = (influencer: Influencer, e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      const phone = influencer.phone.replace(/\D/g, '');
      const url = `https://wa.me/${phone}`;
      window.open(url, '_blank');
  };

  const handleStatusChange = (influencerId: string, newStatus: DeliveryStatus) => {
    const updatedInfluencers = influencers.map(inf => {
      if (inf.id === influencerId) {
        return { ...inf, deliveryStatus: newStatus };
      }
      return inf;
    });
    setInfluencers(updatedInfluencers);

    const influencer = influencers.find(i => i.id === influencerId);
    if (influencer) {
      const messageGenerator = STATUS_MESSAGES[newStatus];
      if (messageGenerator) {
        const message = messageGenerator(influencer.name.split(' ')[0]);
        const phone = influencer.phone.replace(/\D/g, '');
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
      }
    }
  };

  const handleCopyAddress = (inf: Influencer) => {
    if (!inf.address) return;
    const fullAddress = `${inf.address.street}, ${inf.address.number} ${inf.address.complement ? `(${inf.address.complement})` : ''} - ${inf.address.neighborhood}, ${inf.address.city} - ${inf.address.state}, CEP: ${inf.address.cep}`;
    navigator.clipboard.writeText(fullAddress);
    alert("Endereço copiado!");
  };

  const handleHandleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val && val.length > 3 && !formData.profileImage) {
        setFormData(prev => ({
            ...prev,
            profileImage: `https://ui-avatars.com/api/?name=${val.replace('@', '')}&background=random&color=fff`
        }));
    }
  };

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        if (!data.erro && formData.address) {
          setFormData({
            ...formData,
            address: {
              ...formData.address,
              street: data.logradouro,
              neighborhood: data.bairro,
              city: data.localidade,
              state: data.uf,
              cep: cep,
              complement: formData.address?.complement || ''
            }
          });
        }
      } catch (error) {
        console.error("Erro ao buscar CEP", error);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof Influencer] as any,
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profileImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleProduct = (product: string) => {
    setFormData(prev => {
      const current = prev.selectedProducts || [];
      if (current.includes(product)) {
        return { ...prev, selectedProducts: current.filter(p => p !== product) };
      } else {
        return { ...prev, selectedProducts: [...current, product] };
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalProfileImage = formData.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || '')}&background=random&color=fff`;

    if (editingId) {
        setInfluencers(prev => prev.map(inf => {
            if (inf.id === editingId) {
                return {
                    ...inf,
                    ...formData as Influencer,
                    profileImage: finalProfileImage,
                    followers: Number(formData.followers)
                };
            }
            return inf;
        }));
    } else {
        const newInfluencer: Influencer = {
            id: Math.random().toString(36).substr(2, 9),
            name: formData.name!,
            handle: formData.handle!.startsWith('@') ? formData.handle! : `@${formData.handle}`,
            platform: formData.platform!,
            followers: Number(formData.followers),
            phone: formData.phone!,
            profileImage: finalProfileImage,
            productReceivedDate: new Date().toISOString(),
            status: InfluencerStatus.Pending,
            posts: [],
            goals: formData.goals || { storiesPerWeek: 1, feedPerWeek: 1 },
            address: formData.address as any,
            selectedProducts: formData.selectedProducts,
            notes: formData.notes,
            deliveryStatus: formData.deliveryStatus,
            isArchived: false // Novos começam fora da lixeira
        };
        setInfluencers(prev => [...prev, newInfluencer]);
    }

    handleCloseModal();
  };

  const handleCloseModal = () => {
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(initialFormState);
  };

  // Lógica de Filtro Aprimorada para Lixeira
  const filteredInfluencers = influencers.filter(inf => {
      // 1. Filtro de Lixeira (Lógica Crucial)
      const isArchived = inf.isArchived === true;
      if (showTrash && !isArchived) return false; // Se estou vendo lixeira, não mostre ativos
      if (!showTrash && isArchived) return false; // Se estou vendo ativos, não mostre lixeira

      // 2. Filtro de Texto
      const matchesSearch = inf.name.toLowerCase().includes(searchTerm.toLowerCase()) || inf.handle.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 3. Filtro de Mês
      let matchesMonth = true;
      if (monthFilter !== 'Todos') {
          const date = new Date(inf.productReceivedDate);
          const monthName = date.toLocaleString('pt-BR', { month: 'long' });
          matchesMonth = monthName.toLowerCase() === monthFilter.toLowerCase();
      }

      return matchesSearch && matchesMonth;
  });

  const getProfileLink = (platform: Platform, handle: string) => {
      const cleanHandle = handle.replace('@', '');
      if (platform === Platform.Instagram) return `https://instagram.com/${cleanHandle}`;
      if (platform === Platform.TikTok) return `https://tiktok.com/@${cleanHandle}`;
      return '#';
  };

  return (
    <div className="space-y-8">
      
      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <p className="text-xs text-slate-500 font-bold uppercase mb-1">Total de Parceiros</p>
             <p className="text-2xl font-bold text-slate-800">{kpiStats.total}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <p className="text-xs text-purple-500 font-bold uppercase mb-1 flex items-center gap-1"><Package size={12}/> Em Separação</p>
             <p className="text-2xl font-bold text-purple-600">{kpiStats.inSeparation}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <p className="text-xs text-amber-500 font-bold uppercase mb-1 flex items-center gap-1"><AlertTriangle size={12}/> Pendentes Sistema</p>
             <p className="text-2xl font-bold text-amber-600">{kpiStats.pendingSystem}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <p className="text-xs text-green-600 font-bold uppercase mb-1 flex items-center gap-1"><CheckCircle size={12}/> Entregues</p>
             <p className="text-2xl font-bold text-green-700">{kpiStats.delivered}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
             <p className="text-xs text-emerald-500 font-bold uppercase mb-1 flex items-center gap-1"><CheckCircle size={12}/> Produto Aprovado</p>
             <p className="text-2xl font-bold text-emerald-600">{kpiStats.approved}</p>
          </div>
      </div>

      <div className="flex flex-col gap-2">
         <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             {showTrash ? (
                 <><Trash2 className="text-red-500" /> Lixeira / Arquivo Morto</>
             ) : (
                 "Parceiros Registrados"
             )}
         </h1>
         <p className="text-slate-500">
             {showTrash 
                ? "Aqui estão os cadastros removidos. Você pode restaurá-los ou apagar definitivamente."
                : "Adicione, edite e acompanhe o status dos seus parceiros. Use a lixeira para excluir e o lápis para editar."
             }
         </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por nome ou @instagram..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Botão de Alternar Lixeira */}
            <button 
                onClick={() => setShowTrash(!showTrash)}
                className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors border ${showTrash ? 'bg-red-50 text-red-600 border-red-200' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
            >
                {showTrash ? (
                    <>Ver Ativos <CheckCircle size={18}/></>
                ) : (
                    <>Lixeira <Trash2 size={18}/></>
                )}
            </button>

            <select 
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-600 outline-none focus:ring-2 focus:ring-purple-500"
            >
                <option value="Todos">Todos os Meses</option>
                <option value="outubro">Outubro</option>
                <option value="novembro">Novembro</option>
                <option value="dezembro">Dezembro</option>
            </select>
            
            {!showTrash && (
                <button 
                    onClick={() => {
                        setEditingId(null);
                        setFormData(initialFormState);
                        setIsModalOpen(true);
                    }}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm ml-auto md:ml-2"
                >
                    <Plus size={18} /> Novo Parceiro
                </button>
            )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto min-h-[400px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold tracking-wider">
              <th className="px-6 py-4">Parceiro / Rede</th>
              <th className="px-6 py-4">Status Logística</th>
              <th className="px-6 py-4">Produtos</th>
              <th className="px-6 py-4">Endereço de Entrega</th>
              <th className="px-6 py-4">Data Cadastro</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredInfluencers.length > 0 ? filteredInfluencers.map((inf) => (
              <tr key={inf.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={inf.profileImage} alt={inf.name} className="w-10 h-10 rounded-full border border-slate-100 object-cover" />
                    <div>
                      <p className="font-medium text-slate-800 flex items-center gap-1">
                          {inf.name}
                          {inf.isArchived && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 rounded">Arquivado</span>}
                      </p>
                      <a 
                        href={getProfileLink(inf.platform, inf.handle)} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-purple-600 font-medium flex items-center gap-1 hover:underline mt-0.5"
                      >
                         {inf.platform === Platform.Instagram ? <Instagram size={12} /> : <Music2 size={12} />}
                         {inf.handle} <ExternalLink size={10} />
                      </a>
                      <p className="text-[10px] text-slate-400 mt-0.5">{inf.followers.toLocaleString('pt-BR')} seguidores</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <div className="flex flex-col gap-1">
                      <select 
                        value={inf.deliveryStatus} 
                        onChange={(e) => handleStatusChange(inf.id, e.target.value as DeliveryStatus)}
                        className={`text-xs font-medium rounded-full px-2 py-1 border-none cursor-pointer outline-none focus:ring-2 focus:ring-purple-500
                            ${inf.deliveryStatus === DeliveryStatus.Entregue ? 'bg-green-100 text-green-700' : 
                              inf.deliveryStatus === DeliveryStatus.Enviado ? 'bg-blue-100 text-blue-700' : 
                              inf.deliveryStatus === DeliveryStatus.Separacao ? 'bg-purple-100 text-purple-700' : 
                              'bg-slate-100 text-slate-600'}`}
                      >
                         {Object.values(DeliveryStatus).map(s => (
                             <option key={s} value={s}>{s}</option>
                         ))}
                      </select>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <MessageCircle size={10} className="text-green-500"/> WhatsApp Auto
                      </span>
                   </div>
                </td>
                <td className="px-6 py-4">
                   <div className="flex flex-wrap gap-1 max-w-[200px]">
                     {inf.selectedProducts && inf.selectedProducts.length > 0 ? (
                        inf.selectedProducts.slice(0, 2).map((p, i) => (
                          <span key={i} className="text-[10px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 truncate max-w-[80px]">
                            {p}
                          </span>
                        ))
                     ) : <span className="text-xs text-slate-400">-</span>}
                     {inf.selectedProducts && inf.selectedProducts.length > 2 && (
                       <span className="text-[10px] text-slate-400">+{inf.selectedProducts.length - 2}</span>
                     )}
                   </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 max-w-[250px]">
                  {inf.address ? (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-start gap-1">
                        <MapPin size={12} className="mt-0.5 flex-shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-medium" title={`${inf.address.street}, ${inf.address.number}`}>
                           {inf.address.street}, {inf.address.number}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 pl-4">
                          {inf.address.complement && <span className="font-semibold text-purple-600">{inf.address.complement} - </span>}
                          {inf.address.neighborhood}, {inf.address.city}-{inf.address.state}
                      </span>
                      <span className="text-[10px] text-slate-400 pl-4">CEP: {inf.address.cep}</span>
                      <button 
                        onClick={() => handleCopyAddress(inf)}
                        className="text-[10px] text-purple-600 hover:text-purple-800 flex items-center gap-1 pl-4 mt-1 font-medium transition-colors"
                      >
                         <Copy size={10} /> Copiar Completo
                      </button>
                    </div>
                  ) : <span className="text-slate-400 text-xs">Pendente</span>}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  {new Date(inf.productReceivedDate).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                        onClick={(e) => handleContactWhatsApp(inf, e)}
                        className="p-1.5 bg-green-50 text-green-600 rounded transition-colors hover:bg-green-100" 
                        title="Falar no WhatsApp"
                    >
                      <MessageCircle size={16} />
                    </button>
                    <button 
                        onClick={(e) => handleEdit(inf, e)}
                        className="p-1.5 bg-blue-50 text-blue-600 rounded transition-colors hover:bg-blue-100" 
                        title={showTrash ? "Ver Detalhes / Restaurar" : "Editar / Ver Detalhes"}
                    >
                      {showTrash ? <RotateCcw size={16} /> : <Edit size={16} />}
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  {showTrash ? "A lixeira está vazia." : "Nenhuma influenciadora encontrada para este filtro."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cadastro Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex justify-between items-center z-10">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  {editingId ? 'Editar Influenciadora' : 'Cadastrar Nova Influenciadora'}
                  {formData.isArchived && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full flex items-center gap-1"><Trash2 size={12}/> Na Lixeira</span>}
              </h2>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Dados Pessoais */}
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-700 border-b pb-2">Dados Pessoais</h3>
                
                {/* Upload Foto */}
                <div className="flex flex-col gap-2 mb-2">
                    <label className="block text-sm font-medium text-slate-600">Foto de Perfil</label>
                    <div className="flex gap-4 items-center">
                        <div className="w-16 h-16 rounded-full border border-slate-200 overflow-hidden bg-slate-50 flex-shrink-0">
                            {formData.profileImage ? (
                                <img src={formData.profileImage} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                    <ImageIcon size={24} />
                                </div>
                            )}
                        </div>
                        <div className="flex-1 space-y-2">
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center justify-center gap-2 border border-slate-300 border-dashed rounded-lg p-2 cursor-pointer hover:bg-slate-50 text-slate-600 text-sm"
                            >
                                <Upload size={16} /> Enviar Foto do Dispositivo
                                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                            </div>
                            <input 
                                name="profileImage" 
                                value={formData.profileImage} 
                                onChange={handleInputChange} 
                                className="w-full border rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-500 text-xs" 
                                placeholder="Ou cole o link da foto aqui..." 
                            />
                        </div>
                    </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">Nome Completo</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" placeholder="Ex: Maria Silva" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">@Handle (Instagram/TikTok)</label>
                    <input 
                        required 
                        name="handle" 
                        value={formData.handle} 
                        onChange={handleInputChange} 
                        onBlur={handleHandleBlur}
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" 
                        placeholder="@usuario" 
                    />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-slate-600 mb-1">Plataforma</label>
                     <select name="platform" value={formData.platform} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500">
                       <option value={Platform.Instagram}>Instagram</option>
                       <option value={Platform.TikTok}>TikTok</option>
                     </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Seguidores (Exato)</label>
                    <input 
                        type="number" 
                        name="followers" 
                        value={formData.followers} 
                        onChange={handleInputChange} 
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" 
                        placeholder="Ex: 500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">WhatsApp</label>
                    <input name="phone" value={formData.phone} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" placeholder="11999999999" />
                  </div>
                </div>
              </div>

              {/* Endereço */}
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-700 border-b pb-2">Endereço de Entrega</h3>
                <div className="grid grid-cols-3 gap-4">
                   <div className="col-span-1">
                      <label className="block text-sm font-medium text-slate-600 mb-1">CEP</label>
                      <input 
                        name="address.cep" 
                        value={formData.address?.cep} 
                        onChange={handleInputChange} 
                        onBlur={handleCepBlur}
                        className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" 
                        placeholder="00000-000"
                      />
                   </div>
                   <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Rua</label>
                      <input name="address.street" value={formData.address?.street} onChange={handleInputChange} className="w-full border bg-slate-50 rounded-lg px-3 py-2" readOnly />
                   </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                   <div className="col-span-1">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Número</label>
                      <input name="address.number" value={formData.address?.number} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" />
                   </div>
                   <div className="col-span-2">
                      <label className="block text-sm font-medium text-slate-600 mb-1">Bairro</label>
                      <input name="address.neighborhood" value={formData.address?.neighborhood} onChange={handleInputChange} className="w-full border bg-slate-50 rounded-lg px-3 py-2" readOnly />
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Cidade</label>
                      <input name="address.city" value={formData.address?.city} onChange={handleInputChange} className="w-full border bg-slate-50 rounded-lg px-3 py-2" readOnly />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">Estado</label>
                      <input name="address.state" value={formData.address?.state} onChange={handleInputChange} className="w-full border bg-slate-50 rounded-lg px-3 py-2" readOnly />
                   </div>
                </div>
                
                {/* Complemento Destacado */}
                <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                   <label className="block text-sm font-bold text-purple-800 mb-1">Complemento (Apto, Bloco, etc)</label>
                   <input 
                        name="address.complement" 
                        value={formData.address?.complement} 
                        onChange={handleInputChange} 
                        className="w-full border border-purple-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                        placeholder="Ex: Apto 102, Bloco C" 
                   />
                </div>
              </div>

              {/* Logística e Produtos */}
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <h3 className="font-semibold text-slate-700 border-b pb-2">Seleção de Produtos</h3>
                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                        {PRODUCT_CATALOG.map(prod => (
                          <label key={prod} className={`flex items-center gap-2 p-2 rounded border cursor-pointer transition-colors ${formData.selectedProducts?.includes(prod) ? 'bg-purple-50 border-purple-200' : 'bg-white border-slate-200'}`}>
                              <input 
                                type="checkbox" 
                                checked={formData.selectedProducts?.includes(prod)}
                                onChange={() => toggleProduct(prod)}
                                className="accent-purple-600"
                              />
                              <span className="text-sm text-slate-700">{prod}</span>
                          </label>
                        ))}
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h3 className="font-semibold text-slate-700 border-b pb-2">Status e Notas</h3>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Status de Envio</label>
                        <select name="deliveryStatus" value={formData.deliveryStatus} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500">
                            {Object.values(DeliveryStatus).map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Notas Internas</label>
                        <textarea name="notes" value={formData.notes} onChange={handleInputChange} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500" rows={3} placeholder="Ex: Gosta de tons neutros..." />
                    </div>
                 </div>
              </div>

              <div className="md:col-span-2 border-t pt-6 flex items-center justify-between">
                 {/* Lógica de Exclusão e Restauração */}
                 <div>
                     {editingId && (
                        formData.isArchived ? (
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleRestore}
                                    className="px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg font-medium flex items-center gap-2 transition-colors border border-green-200"
                                >
                                    <RotateCcw size={18} /> Restaurar Cadastro
                                </button>
                                <button
                                    type="button"
                                    onClick={handlePermanentDelete}
                                    className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium flex items-center gap-2 transition-colors border border-red-700 shadow-sm"
                                >
                                    <Trash2 size={18} /> Excluir Definitivamente
                                </button>
                            </div>
                        ) : (
                             <button
                                 type="button"
                                 onClick={handleArchive}
                                 className="px-4 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-lg font-medium flex items-center gap-2 transition-colors border border-orange-200"
                             >
                                 <Archive size={18} /> Mover para Lixeira
                             </button>
                        )
                     )}
                 </div>

                 {/* Botões de Ação (Lado Direito) */}
                 <div className="flex gap-3">
                     <button type="button" onClick={handleCloseModal} className="px-6 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium">Cancelar</button>
                     {!formData.isArchived && (
                        <button type="submit" className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium shadow-lg shadow-purple-200 flex items-center gap-2">
                            <Save size={18} />
                            {editingId ? 'Salvar Alterações' : 'Cadastrar e Salvar'}
                        </button>
                     )}
                 </div>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdministrationView;