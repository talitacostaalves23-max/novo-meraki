import React from 'react';
import { Influencer, InfluencerStatus, Platform, DeliveryStatus } from '../types';
import { MessageCircle, Instagram, AlertCircle, CheckCircle, Clock, TrendingUp, BarChart3, ArrowRight, Heart, Eye } from 'lucide-react';

interface Props {
  influencer: Influencer;
  onSelect: (influencer: Influencer) => void;
}

const InfluencerCard: React.FC<Props> = ({ influencer, onSelect }) => {
  // Lógica do Alerta: Se recebeu produto (Entregue) há mais de 10 dias e não tem posts
  const daysSinceReceived = Math.floor((new Date().getTime() - new Date(influencer.productReceivedDate).getTime()) / (1000 * 3600 * 24));
  
  // O alerta só dispara se o status for Entregue E já passou 10 dias E não tem posts
  const isAlert = influencer.deliveryStatus === DeliveryStatus.Entregue && daysSinceReceived > 10 && influencer.posts.length === 0;

  // Cálculos de Metas
  const storiesCount = influencer.posts.filter(p => p.type === 'Story').length;
  const feedCount = influencer.posts.filter(p => p.type !== 'Story').length;
  
  const storiesGoal = influencer.goals?.storiesPerWeek || 1;
  const feedGoal = influencer.goals?.feedPerWeek || 1;

  // Cálculos de Totais (Engajamento)
  const totalLikes = influencer.posts.reduce((acc, curr) => acc + curr.likes, 0);
  const totalViews = influencer.posts.reduce((acc, curr) => acc + (curr.views || 0), 0);

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    let message = `Olá ${influencer.name}! Tudo bem? Passando para acompanhar seus conteúdos da semana! 💜`;
    
    if (isAlert) {
        message = `Oi ${influencer.name}! Vi aqui que seus produtos chegaram há ${daysSinceReceived} dias. Conseguimos agendar a postagem para essa semana? Se precisar de ajuda com o roteiro, me avisa!`;
    }

    const url = `https://wa.me/${influencer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div 
      onClick={() => onSelect(influencer)}
      className={`group relative bg-white rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer overflow-hidden ${isAlert ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-100 hover:border-purple-200'}`}
    >
      {/* Alerta Banner Topo (Apenas se Atrasado) */}
      {isAlert && (
        <div className="bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider py-1.5 px-4 flex items-center justify-center gap-1 border-b border-red-100 animate-pulse">
            <AlertCircle size={12} /> Atrasado ({daysSinceReceived} dias sem post)
        </div>
      )}

      {/* Header com Capa */}
      <div className={`h-16 border-b border-slate-100 relative overflow-hidden ${isAlert ? 'bg-red-50/50' : 'bg-gradient-to-r from-slate-50 to-purple-50'}`}>
        {!isAlert && (
            <div className="absolute top-0 right-0 p-3 opacity-10">
                <TrendingUp size={40} className="text-purple-600" />
            </div>
        )}
        <div className="absolute top-3 right-3">
             <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 shadow-sm
                ${influencer.status === InfluencerStatus.Completed ? 'bg-green-100 text-green-700 border-green-200' : 
                  'bg-white text-slate-500 border-slate-200'}`}
              >
                {influencer.status === InfluencerStatus.Completed ? <CheckCircle size={10} /> : <Clock size={10} />}
                {influencer.status === InfluencerStatus.Completed ? 'Concluído' : 'Ativo'}
              </span>
        </div>
      </div>

      <div className="px-5 pb-5">
        {/* Profile Section */}
        <div className="relative flex justify-between items-end -mt-8 mb-4">
            <img 
              src={influencer.profileImage} 
              alt={influencer.name} 
              className={`w-16 h-16 rounded-2xl object-cover border-4 shadow-md bg-white ${isAlert ? 'border-red-100' : 'border-white'}`}
            />
            <div className="text-right">
                <div className="flex items-center justify-end gap-1 text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-0.5">
                    Seguidores
                </div>
                <div className="text-lg font-bold text-slate-800 leading-none">
                    {influencer.followers.toLocaleString('pt-BR')}
                </div>
            </div>
        </div>

        <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-lg leading-tight truncate">{influencer.name}</h3>
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
                {influencer.platform === Platform.Instagram ? <Instagram size={14} className="text-pink-600" /> : <span>🎵</span>}
                <span className="font-medium">{influencer.handle}</span>
            </div>
        </div>

        {/* --- PERFORMANCE GRID --- */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 mb-4">
            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                
                {/* Stories Goal */}
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Stories/Semana</span>
                    <div className="flex items-center gap-1">
                        <span className={`text-sm font-bold ${storiesCount >= storiesGoal ? 'text-green-600' : 'text-slate-800'}`}>
                            {storiesCount}/{storiesGoal}
                        </span>
                        {storiesCount >= storiesGoal && <CheckCircle size={12} className="text-green-500"/>}
                    </div>
                </div>

                {/* Feed Goal */}
                <div className="flex flex-col border-l border-slate-200 pl-4">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Feed/Semana</span>
                    <div className="flex items-center gap-1">
                        <span className={`text-sm font-bold ${feedCount >= feedGoal ? 'text-green-600' : 'text-slate-800'}`}>
                            {feedCount}/{feedGoal}
                        </span>
                        {feedCount >= feedGoal && <CheckCircle size={12} className="text-green-500"/>}
                    </div>
                </div>

                <div className="col-span-2 h-px bg-slate-200 my-1"></div>

                {/* Total Likes */}
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mb-0.5 flex items-center gap-1">
                        <Heart size={10} /> Total Curtidas
                    </span>
                    <span className="text-sm font-bold text-slate-800">{totalLikes.toLocaleString('pt-BR')}</span>
                </div>

                {/* Total Views */}
                <div className="flex flex-col border-l border-slate-200 pl-4">
                    <span className="text-[10px] uppercase font-bold text-slate-400 mb-0.5 flex items-center gap-1">
                        <Eye size={10} /> Total Views
                    </span>
                    <span className="text-sm font-bold text-slate-800">{totalViews.toLocaleString('pt-BR')}</span>
                </div>

            </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-2">
            <button 
                className={`flex-1 text-white text-xs font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 group-hover:shadow-lg ${isAlert ? 'bg-red-600 hover:bg-red-700 shadow-red-200' : 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'}`}
            >
                {isAlert ? 'Resolver Atraso' : 'Ver Painel'} <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
                onClick={handleWhatsApp}
                className={`w-10 rounded-lg flex items-center justify-center transition-colors border ${isAlert ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'}`}
                title="Cobrar no WhatsApp"
            >
                <MessageCircle size={16} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default InfluencerCard;