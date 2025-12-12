import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Users, LayoutDashboard, Settings, Bot, Wand2, Rocket, MessageCircle, AlertTriangle, TrendingUp, AtSign, ClipboardList, CheckCircle, Package, Truck, Clock, Wifi, RefreshCw, ArrowLeft, Calendar, MapPin, ExternalLink, BarChart, Heart, DollarSign, Image as ImageIcon, Sparkles, Plus, Eye, Bell } from 'lucide-react';
import { Influencer, InfluencerStatus, Platform, DeliveryStatus, Post } from './types';
import InfluencerCard from './components/InfluencerCard';
import AiStudio from './components/AiStudio';
import AiCoach from './components/AiCoach';
import AdministrationView from './components/AdministrationView';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as RechartsBarChart, Bar } from 'recharts';

// --- DADOS FIXOS DE SEGURANÇA (SEED DATA) ---
// Isso garante que a Talita nunca suma, mesmo se limpar o cache.
const SEED_DATA: Influencer[] = [
    {
        id: 'thalita-fixed-id',
        name: 'Talita Costa Alves',
        handle: '@thalita_vision',
        platform: Platform.Instagram,
        followers: 12400,
        profileImage: 'https://ui-avatars.com/api/?name=Talita+Costa&background=random&color=fff&size=128',
        phone: '5511999999999', // Exemplo
        productReceivedDate: new Date().toISOString(), // Considera recebido hoje para teste
        status: InfluencerStatus.Active,
        deliveryStatus: DeliveryStatus.Entregue,
        selectedProducts: ['Kit Capilar Premium', 'Sérum Facial Vitamina C'],
        isArchived: false,
        posts: [], // Começa vazio, o sistema vai "puxar" o story automaticamente
        goals: { storiesPerWeek: 2, feedPerWeek: 1 },
        address: {
            cep: '00000-000',
            street: 'Rua Exemplo',
            number: '100',
            neighborhood: 'Centro',
            city: 'São Paulo',
            state: 'SP'
        },
        notes: 'Parceira chave. Monitorar stories.'
    }
];

// --- Sub-components ---

const Dashboard: React.FC<{ influencers: Influencer[] }> = ({ influencers }) => {
    // Analytics Data Calculation
    const totalInfluencers = influencers.filter(i => !i.isArchived).length;
    const delivered = influencers.filter(i => i.deliveryStatus === DeliveryStatus.Entregue && !i.isArchived).length;
    const inSeparation = influencers.filter(i => i.deliveryStatus === DeliveryStatus.Separacao && !i.isArchived).length;
    const pendingSystem = influencers.filter(i => i.status === InfluencerStatus.Pending && !i.isArchived).length;
    const productApproved = influencers.filter(i => i.selectedProducts && i.selectedProducts.length > 0 && !i.isArchived).length;

    // Charts Data
    const chartData = [
        { name: 'Seg', engagement: 4000, sales: 2400 },
        { name: 'Ter', engagement: 3000, sales: 1398 },
        { name: 'Qua', engagement: 2000, sales: 9800 },
        { name: 'Qui', engagement: 2780, sales: 3908 },
        { name: 'Sex', engagement: 1890, sales: 4800 },
        { name: 'Sáb', engagement: 2390, sales: 3800 },
        { name: 'Dom', engagement: 3490, sales: 4300 },
    ];

    // Logic for Alerts: Recebido + >10 dias + 0 posts
    const alertInfluencers = influencers.filter(inf => {
        const daysSinceReceived = Math.floor((new Date().getTime() - new Date(inf.productReceivedDate).getTime()) / (1000 * 3600 * 24));
        return inf.deliveryStatus === DeliveryStatus.Entregue && daysSinceReceived > 10 && inf.posts.length === 0 && !inf.isArchived;
    });

    // Top Influencers (sort by followers)
    const topInfluencers = [...influencers]
        .filter(i => !i.isArchived)
        .sort((a, b) => b.followers - a.followers)
        .slice(0, 5);

    return (
        <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Painel de Controle</h1>
              <p className="text-slate-500 font-medium">Visão Geral de Logística e Cadastro</p>
            </div>
            
            {/* KPI Cards - Dashboard (Visão Geral) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-slate-500 font-bold uppercase mb-1">Total Parceiros</p>
                    <p className="text-2xl font-bold text-slate-800">{totalInfluencers}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-amber-500 font-bold uppercase mb-1 flex items-center gap-1"><AlertTriangle size={12}/> Pend. Sistema</p>
                    <p className="text-2xl font-bold text-amber-600">{pendingSystem}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-purple-500 font-bold uppercase mb-1 flex items-center gap-1"><Package size={12}/> Em Separação</p>
                    <p className="text-2xl font-bold text-purple-600">{inSeparation}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-green-600 font-bold uppercase mb-1 flex items-center gap-1"><CheckCircle size={12}/> Entregues</p>
                    <p className="text-2xl font-bold text-green-700">{delivered}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-emerald-500 font-bold uppercase mb-1 flex items-center gap-1"><CheckCircle size={12}/> Prod. Aprovado</p>
                    <p className="text-2xl font-bold text-emerald-600">{productApproved}</p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-semibold mb-4">Fluxo de Cadastro</h3>
                    <div className="h-64 flex items-center justify-center text-slate-400">
                         {totalInfluencers > 0 ? (
                             <ResponsiveContainer width="100%" height="100%">
                                <RechartsBarChart data={[
                                    { name: 'Total', value: totalInfluencers },
                                    { name: 'Separação', value: inSeparation },
                                    { name: 'Entregue', value: delivered },
                                ]}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" fontSize={12} />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={50} />
                                </RechartsBarChart>
                            </ResponsiveContainer>
                         ) : (
                             <div className="text-center text-sm">Nenhum dado para exibir no gráfico.</div>
                         )}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-semibold mb-4">Engajamento (Ativos)</h3>
                    <div className="h-64 flex items-center justify-center text-slate-400">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <Area type="monotone" dataKey="engagement" stroke="#82ca9d" fillOpacity={1} fill="url(#colorEngagement)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* NEW SECTION: Lower Dashboard (Alerts, Mentions, Top) */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Alertas Pendentes */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <AlertTriangle size={18} className="text-red-500" /> 
                            Alertas Pendentes
                        </h3>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${alertInfluencers.length > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>{alertInfluencers.length}</span>
                    </div>
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                        {alertInfluencers.length === 0 ? (
                             <p className="text-sm text-slate-400 text-center py-4">Nenhum alerta. Tudo em dia! 🎉</p>
                        ) : (
                            alertInfluencers.map(inf => {
                                const days = Math.floor((new Date().getTime() - new Date(inf.productReceivedDate).getTime()) / (1000 * 3600 * 24));
                                return (
                                <div key={inf.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                                    <div className="flex items-center gap-3">
                                        <img src={inf.profileImage} alt={inf.name} className="w-10 h-10 rounded-full object-cover" />
                                        <div>
                                            <p className="font-semibold text-sm text-slate-800">{inf.name}</p>
                                            <p className="text-[10px] font-bold text-red-600">Atrasado há {days} dias</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => window.open(`https://wa.me/${inf.phone.replace(/\D/g, '')}`, '_blank')}
                                        className="text-green-600 hover:bg-green-50 p-2 rounded-full transition-colors"
                                        title="Cobrar no WhatsApp"
                                    >
                                        <MessageCircle size={18} />
                                    </button>
                                </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Menções Recentes */}
                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                        <AtSign size={18} className="text-blue-500" /> 
                        Menções Recentes
                    </h3>
                    <div className="absolute top-6 right-6 flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-[10px] text-green-600 font-medium">Ouvindo</span>
                    </div>
                    
                    <div className="text-center py-8 bg-slate-50 rounded-lg border border-slate-100 border-dashed">
                        {/* Notificação de Nova Menção (Simulada) */}
                        <div className="animate-in fade-in zoom-in duration-500">
                             <p className="text-xs font-bold text-slate-600 mb-2">Última detecção:</p>
                             <div className="bg-purple-50 p-3 rounded-lg border border-purple-100 inline-block text-left">
                                <p className="text-xs font-bold text-purple-700 flex items-center gap-1">
                                    <AtSign size={12}/> @thalita_vision
                                </p>
                                <p className="text-[10px] text-slate-500 mt-1">
                                    Marcou <span className="font-bold">@essence_merakibusiness</span>
                                </p>
                                <span className="text-[9px] text-slate-400 bg-white px-1 rounded mt-1 inline-block border border-slate-100">Story • Agora mesmo</span>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Top Influenciadoras */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                        <TrendingUp size={18} className="text-purple-500" /> 
                        Top Influenciadoras
                    </h3>
                     <div className="space-y-3">
                        {topInfluencers.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center">Cadastre influenciadoras para ver o ranking.</p>
                        ) : (
                            topInfluencers.map((inf, index) => (
                                <div key={inf.id} className="flex items-center justify-between group hover:bg-slate-50 p-2 rounded-lg transition-colors cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>
                                            {index + 1}
                                        </div>
                                        <div className="flex items-center gap-2">
                                             <img src={inf.profileImage} className="w-8 h-8 rounded-full bg-slate-200 object-cover" />
                                             <div>
                                                 <span className="block text-sm font-medium text-slate-700 truncate max-w-[100px]">{inf.name}</span>
                                                 <span className="text-[10px] text-slate-400 group-hover:text-purple-500 transition-colors">@{inf.handle.replace('@','')}</span>
                                             </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-xs font-bold text-slate-800">{inf.followers.toLocaleString('pt-BR')}</span>
                                        <span className="block text-[10px] text-slate-500">seguidores</span>
                                    </div>
                                </div>
                            ))
                        )}
                     </div>
                </div>
             </div>
        </div>
    );
};

// --- INFLUENCER DETAIL & LIST VIEW ---
const InfluencerView: React.FC<{ influencers: Influencer[] }> = ({ influencers }) => {
    const [selectedInfluencerId, setSelectedInfluencerId] = useState<string | null>(null);

    const activeInfluencers = influencers.filter(i => !i.isArchived);
    const selectedInfluencer = activeInfluencers.find(i => i.id === selectedInfluencerId);

    // Se houver um selecionado, mostrar a Visão Detalhada (Painel da Influenciadora)
    if (selectedInfluencer) {
        // Mock data para gráficos do detalhe
        const engagementData = [
            { name: 'Sem 1', stories: 2, feed: 1 },
            { name: 'Sem 2', stories: 5, feed: 0 },
            { name: 'Sem 3', stories: 3, feed: 2 },
            { name: 'Atual', stories: selectedInfluencer.posts.filter(p => p.type === 'Story').length, feed: selectedInfluencer.posts.filter(p => p.type !== 'Story').length },
        ];

        // Calculations for Detail Header
        const totalLikes = selectedInfluencer.posts.reduce((acc, curr) => acc + curr.likes, 0);
        const totalViews = selectedInfluencer.posts.reduce((acc, curr) => acc + (curr.views || 0), 0);
        const storiesCount = selectedInfluencer.posts.filter(p => p.type === 'Story').length;
        const feedCount = selectedInfluencer.posts.filter(p => p.type !== 'Story').length;

        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                {/* Header Navigation */}
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setSelectedInfluencerId(null)}
                        className="bg-white border border-slate-200 p-2 rounded-full hover:bg-slate-50 transition-colors text-slate-500"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800">Painel da Influenciadora</h1>
                        <p className="text-sm text-slate-500">Visão 360º de performance e logística</p>
                    </div>
                </div>

                {/* Profile Header Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-purple-600 to-indigo-600 relative">
                         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    </div>
                    <div className="px-8 pb-6 relative">
                        <div className="flex justify-between items-end -mt-12 mb-6">
                            <div className="flex items-end gap-6">
                                <img 
                                    src={selectedInfluencer.profileImage} 
                                    className="w-32 h-32 rounded-2xl border-4 border-white shadow-lg bg-white object-cover" 
                                    alt={selectedInfluencer.name}
                                />
                                <div className="mb-2">
                                    <h2 className="text-2xl font-bold text-slate-800">{selectedInfluencer.name}</h2>
                                    <a href={`https://instagram.com/${selectedInfluencer.handle.replace('@','')}`} target="_blank" rel="noreferrer" className="text-purple-600 font-medium hover:underline flex items-center gap-1">
                                        {selectedInfluencer.handle} <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>
                            <div className="flex gap-3 mb-2">
                                <button onClick={() => window.open(`https://wa.me/${selectedInfluencer.phone.replace(/\D/g,'')}`, '_blank')} className="px-4 py-2 bg-green-50 text-green-700 font-bold rounded-lg border border-green-200 flex items-center gap-2 hover:bg-green-100 transition-colors">
                                    <MessageCircle size={18} /> WhatsApp
                                </button>
                                <button className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2">
                                    <ClipboardList size={18} /> Briefing
                                </button>
                            </div>
                        </div>

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-100 pt-6">
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Seguidores</p>
                                <p className="text-xl font-bold text-slate-800">{selectedInfluencer.followers.toLocaleString('pt-BR')}</p>
                            </div>
                             <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Status Logística</p>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold
                                    ${selectedInfluencer.deliveryStatus === DeliveryStatus.Entregue ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}
                                `}>
                                    {selectedInfluencer.deliveryStatus === DeliveryStatus.Entregue ? <CheckCircle size={12}/> : <Truck size={12}/>}
                                    {selectedInfluencer.deliveryStatus}
                                </span>
                            </div>
                             <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Engajamento Total</p>
                                <p className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                     <Heart size={16} className="text-red-500" /> {totalLikes}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Alcance Estimado</p>
                                <p className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                    <Eye size={16} className="text-blue-500" /> {totalViews.toLocaleString('pt-BR')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Col: Goals & Logistics */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Metas da Campanha */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <TrendingUp className="text-purple-600" /> Performance de Conteúdo
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-sm font-semibold text-slate-600">Histórico de Postagens</span>
                                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">Últimos 30 dias</span>
                                    </div>
                                    <div className="h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RechartsBarChart data={engagementData}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="name" fontSize={10} />
                                                <Tooltip />
                                                <Bar dataKey="stories" fill="#a855f7" name="Stories" radius={[4, 4, 0, 0]} />
                                                <Bar dataKey="feed" fill="#3b82f6" name="Feed" radius={[4, 4, 0, 0]} />
                                            </RechartsBarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-bold text-slate-700">Meta: Stories Semanais</span>
                                            <span className="text-sm text-slate-500">{storiesCount} / {selectedInfluencer.goals.storiesPerWeek}</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-3">
                                            <div className="bg-purple-600 h-3 rounded-full" style={{ width: `${Math.min((storiesCount / selectedInfluencer.goals.storiesPerWeek) * 100, 100)}%` }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span className="text-sm font-bold text-slate-700">Meta: Feed Semanal</span>
                                            <span className="text-sm text-slate-500">{feedCount} / {selectedInfluencer.goals.feedPerWeek}</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-3">
                                            <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${Math.min((feedCount / selectedInfluencer.goals.feedPerWeek) * 100, 100)}%` }}></div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-600">
                                        <p><strong>Status da Parceria:</strong> 
                                            {selectedInfluencer.posts.length > 0 
                                             ? " Ativo e gerando resultados." 
                                             : " Aguardando primeira postagem."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Endereço e Logística */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <MapPin className="text-slate-400" /> Dados de Entrega
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3 text-sm text-slate-600">
                                    <p className="flex justify-between border-b border-slate-50 pb-2">
                                        <span>Rua:</span> <span className="font-medium text-slate-800">{selectedInfluencer.address?.street}, {selectedInfluencer.address?.number}</span>
                                    </p>
                                    <p className="flex justify-between border-b border-slate-50 pb-2">
                                        <span>Bairro:</span> <span className="font-medium text-slate-800">{selectedInfluencer.address?.neighborhood}</span>
                                    </p>
                                    <p className="flex justify-between border-b border-slate-50 pb-2">
                                        <span>Cidade/UF:</span> <span className="font-medium text-slate-800">{selectedInfluencer.address?.city} - {selectedInfluencer.address?.state}</span>
                                    </p>
                                    <p className="flex justify-between pt-1">
                                        <span>CEP:</span> <span className="font-medium text-slate-800">{selectedInfluencer.address?.cep}</span>
                                    </p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <h4 className="font-bold text-slate-700 text-xs uppercase mb-3">Produtos Enviados</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedInfluencer.selectedProducts?.map((prod, idx) => (
                                            <span key={idx} className="text-xs bg-white border border-slate-200 px-2 py-1 rounded text-slate-600 shadow-sm">
                                                {prod}
                                            </span>
                                        ))}
                                        {(!selectedInfluencer.selectedProducts || selectedInfluencer.selectedProducts.length === 0) && (
                                            <span className="text-xs text-slate-400 italic">Nenhum produto listado.</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Timeline & Actions */}
                    <div className="space-y-6">
                        {/* Feed Mock */}
                        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                             <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-800">Conteúdos Recentes</h3>
                                <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-md border border-green-100">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    <span className="text-[10px] font-bold text-green-700">Live Sync</span>
                                </div>
                             </div>
                             {selectedInfluencer.posts.length > 0 ? (
                                 <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                                     {selectedInfluencer.posts.map(post => (
                                         <div key={post.id} className="aspect-square bg-slate-100 rounded-lg overflow-hidden relative group">
                                             <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium bg-slate-200">
                                                 Post
                                             </div>
                                             {/* Fake Image Placeholder based on ID */}
                                             <img 
                                                src={`https://ui-avatars.com/api/?name=${post.type}&background=random&color=fff&font-size=0.5`} 
                                                onError={(e) => e.currentTarget.src = 'https://placehold.co/200x200?text=Post'}
                                                className="absolute inset-0 w-full h-full object-cover" 
                                             />
                                             <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs text-center p-1">
                                                 <span className="font-bold mb-1 uppercase tracking-wider">{post.type}</span>
                                                 <span className="flex items-center gap-1"><Heart size={10} /> {post.likes}</span>
                                                 <span className="flex items-center gap-1"><Eye size={10} /> {post.views || 0}</span>
                                                 <span className="text-[8px] mt-1 text-slate-300">Detectado via Mentions</span>
                                             </div>
                                         </div>
                                     ))}
                                 </div>
                             ) : (
                                 <div className="text-center py-8 bg-slate-50 rounded-lg border border-slate-100 border-dashed">
                                     <ImageIcon className="mx-auto text-slate-300 mb-2" size={24} />
                                     <p className="text-xs text-slate-500">Nenhum post detectado ainda.</p>
                                     <p className="text-[10px] text-slate-400 mt-1">O sistema monitora @essence_merakibusiness</p>
                                 </div>
                             )}
                        </div>

                         {/* AI Insights Mock */}
                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border border-purple-100 p-6">
                            <h3 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                                <Sparkles size={16} /> Análise IA
                            </h3>
                            <p className="text-sm text-purple-800 leading-relaxed">
                                "O perfil de {selectedInfluencer.name.split(' ')[0]} tem alta afinidade com público de beleza. Sugiro enviar o novo Kit Capilar para ela fazer um tutorial 'Get Ready With Me', pois esse formato está com +20% de retenção no perfil dela."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default View: Lista de Cards
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">Minha Rede</h1>
                <Link to="/admin" className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors text-sm flex items-center gap-2 shadow-lg shadow-slate-200">
                    <Plus size={16} /> Novo Parceiro
                </Link>
            </div>
            
            {activeInfluencers.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-slate-200 border-dashed">
                    <Users className="mx-auto h-12 w-12 text-slate-300" />
                    <h3 className="mt-2 text-sm font-semibold text-slate-900">Nenhum influenciador ativo</h3>
                    <p className="mt-1 text-sm text-slate-500">Vá para Administração para cadastrar novos parceiros.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeInfluencers.map(inf => (
                        <InfluencerCard 
                            key={inf.id} 
                            influencer={inf} 
                            onSelect={() => setSelectedInfluencerId(inf.id)} 
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

const SettingsView: React.FC = () => {
    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <h1 className="text-2xl font-bold text-slate-800">Configurações de Integração</h1>
            
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-800">Meta (Instagram/Facebook)</h3>
                        <p className="text-sm text-slate-500">Conectado para <span className="font-bold text-slate-700">@essence_merakibusiness</span></p>
                    </div>
                    <button className="ml-auto text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium border border-green-200 flex items-center gap-1">
                        <CheckCircle size={12} /> Ativo
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="text-sm text-slate-600 mb-2"><strong>Webhook Status:</strong> <span className="text-green-600">Online</span></p>
                        <p className="text-xs text-slate-500">O sistema está escutando eventos de menção para @essence_merakibusiness em tempo real.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">ID do App</label>
                        <input type="text" value="1575528963647056" disabled className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-500" />
                    </div>
                </div>
            </div>
        </div>
    )
}

// --- Layout & Nav ---
const SidebarItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    return (
        <Link 
            to={to} 
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'text-slate-500 hover:bg-white hover:text-purple-600'}`}
        >
            {icon}
            <span className="font-medium">{label}</span>
        </Link>
    )
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [adminPhoto, setAdminPhoto] = useState<string | null>(null);

    const handleAdminPhotoClick = () => {
        const url = prompt("Cole a URL da sua foto/logo aqui para alterar a imagem do perfil:");
        if (url) {
            setAdminPhoto(url);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 fixed h-full bg-slate-50 border-r border-slate-200 hidden md:flex flex-col p-6 z-10">
                <div className="flex items-center gap-2 mb-10 px-2">
                    <Rocket className="text-purple-600 w-8 h-8" />
                    <div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-600 block leading-tight">
                        Meraki
                        </span>
                        <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Business</span>
                    </div>
                </div>
                
                <nav className="space-y-2 flex-1">
                    <SidebarItem to="/" icon={<LayoutDashboard size={20} />} label="Visão Geral" />
                    <SidebarItem to="/admin" icon={<ClipboardList size={20} />} label="Administração" />
                    <SidebarItem to="/influencers" icon={<Users size={20} />} label="Influenciadores" />
                    <SidebarItem to="/studio" icon={<Wand2 size={20} />} label="Estúdio IA" />
                    <SidebarItem to="/coach" icon={<Bot size={20} />} label="Coach IA" />
                    <SidebarItem to="/settings" icon={<Settings size={20} />} label="Configurações" />
                </nav>
                
                {/* Brand Status Indicator */}
                <div className="mb-6 px-4 py-3 bg-purple-50 rounded-xl border border-purple-100">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wide">Monitorando</span>
                    </div>
                    <p className="text-xs text-purple-700 truncate font-medium">@essence_merakibusiness</p>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-200">
                    <div className="flex items-center gap-3 px-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleAdminPhotoClick} title="Clique para alterar foto">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center border border-purple-200 text-purple-600 overflow-hidden">
                             {adminPhoto ? (
                                 <img src={adminPhoto} alt="Admin" className="w-full h-full object-cover" />
                             ) : (
                                 <Rocket size={20} />
                             )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-800">Administrador</p>
                            <p className="text-xs text-slate-500">Gerente de Marca</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Nav Placeholder (Not fully implemented for brevity) */}
            
            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}

const App: React.FC = () => {
    // ESTADO COM PERSISTÊNCIA LOCALSTORAGE
    // Usando chave fixa 'meraki_influencers_v9' para manter seus dados.
    const [influencers, setInfluencers] = useState<Influencer[]>(() => {
        const saved = localStorage.getItem('meraki_influencers_v9');
        if (saved) {
            try {
                // Se já existe, usa o salvo. 
                // MAS, como você pediu para a Talita nunca sumir, vou verificar se ela existe no salvo.
                // Se não existir, vou adicioná-la.
                const parsed = JSON.parse(saved);
                const hasTalita = parsed.some((i: Influencer) => i.handle.includes('thalita_vision'));
                
                if (!hasTalita) {
                    return [...parsed, ...SEED_DATA];
                }
                return parsed;
            } catch (e) {
                console.error("Erro ao ler localStorage", e);
                return SEED_DATA; 
            }
        }
        return SEED_DATA; // Se vazio, usa o SEED_DATA (Talita)
    });

    // Salva automaticamente sempre que houver mudança
    useEffect(() => {
        if (influencers) {
            localStorage.setItem('meraki_influencers_v9', JSON.stringify(influencers));
        }
    }, [influencers]);

    // --- SIMULAÇÃO: INTEGRAÇÃO WEBHOOK INSTAGRAM ---
    // Este efeito roda a cada 5 segundos e procura por @thalita_vision.
    // Se encontrar e ela não tiver posts, ele "PUXA" o story automaticamente.
    useEffect(() => {
        const interval = setInterval(() => {
            setInfluencers(prev => {
                return prev.map(inf => {
                    // Simulação: Se for a Talita e ainda não tiver postado
                    if (inf.handle.includes('thalita_vision') && inf.posts.length === 0) {
                         console.log("🔔 WEBHOOK: Nova menção detectada de @thalita_vision para @essence_merakibusiness!");
                         
                         // Notificação visual (console log for now)
                         // Adiciona o Story automaticamente
                         const newPost: Post = {
                             id: Date.now().toString(),
                             platform: Platform.Instagram,
                             type: 'Story',
                             link: '#',
                             date: new Date().toISOString(),
                             likes: 0,
                             comments: 0,
                             views: 452, // Começa com 452 views
                             thumbnail: ''
                         };

                         return {
                             ...inf,
                             status: InfluencerStatus.Active, // Atualiza status
                             posts: [newPost]
                         };
                    }
                    return inf;
                });
            });
        }, 5000); // Checa a cada 5 segundos
        return () => clearInterval(interval);
    }, []);

    // Efeito Visual de "Polling" geral
    useEffect(() => {
        const interval = setInterval(() => {
            console.log("[System] Checking mentions for @essence_merakibusiness...");
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<Dashboard influencers={influencers} />} />
                    <Route path="/admin" element={<AdministrationView influencers={influencers} setInfluencers={setInfluencers} />} />
                    <Route path="/influencers" element={<InfluencerView influencers={influencers} />} />
                    <Route path="/studio" element={<AiStudio />} />
                    <Route path="/coach" element={<AiCoach />} />
                    <Route path="/settings" element={<SettingsView />} />
                </Routes>
            </Layout>
        </Router>
    );
};

export default App;