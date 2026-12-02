import React, { useState } from 'react';
import { OverviewView } from './OverviewView';
import { ProjectionsView } from './ProjectionsView';
import { SimulatorView } from './SimulatorView';
import { DecisionCenterView } from './DecisionCenterView';
import { useFinance } from '../../context/FinanceContext';
import { canAccessFeature } from '../../lib/permissions';
import { UpgradeModal } from '../UpgradeModal';

export const PlanningTabsView: React.FC = () => {
  const { userProfile } = useFinance();
  const [activeTab, setActiveTab] = useState<'metas' | 'projecoes' | 'simulador' | 'decisao'>('metas');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleTabClick = (tab: 'metas' | 'projecoes' | 'simulador' | 'decisao') => {
    if (tab === 'metas') {
      setActiveTab(tab);
      return;
    }
    
    // Projections, Simulator, Decision Center (AI) are premium
    if (tab === 'projecoes' && !canAccessFeature(userProfile, 'projections')) {
      setShowUpgradeModal(true);
      return;
    }
    if (tab === 'simulador' && !canAccessFeature(userProfile, 'simulator')) {
      setShowUpgradeModal(true);
      return;
    }
    if (tab === 'decisao' && !canAccessFeature(userProfile, 'ai')) {
      setShowUpgradeModal(true);
      return;
    }

    setActiveTab(tab);
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="px-4 sm:px-8 py-4 border-b border-pink-100 flex gap-6 shrink-0 bg-white/30 backdrop-blur-md overflow-x-auto hide-scrollbar">
        <button 
          onClick={() => handleTabClick('metas')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'metas' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          Metas
        </button>
        <button 
          onClick={() => handleTabClick('decisao')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'decisao' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          Central de Decisão
        </button>
        <button 
          onClick={() => handleTabClick('projecoes')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'projecoes' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          Projeções
        </button>
        <button 
          onClick={() => handleTabClick('simulador')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'simulador' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          Simulador
        </button>
      </div>
      
      <div className="flex-1 mt-6 overflow-hidden">
        {activeTab === 'decisao' && (
          <div className="h-full overflow-auto px-4 sm:px-8 mb-8">
            <DecisionCenterView />
          </div>
        )}
        {activeTab === 'metas' && (
          <div className="overflow-auto h-full">
            <OverviewView />
          </div>
        )}
        {activeTab === 'projecoes' && (
          <div className="h-full bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-pink-100/50 overflow-hidden mx-4 sm:mx-8 mb-8">
            <ProjectionsView />
          </div>
        )}
        {activeTab === 'simulador' && (
          <div className="h-full bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-pink-100/50 overflow-auto mx-4 sm:mx-8 mb-8 pt-8">
            <SimulatorView />
          </div>
        )}
      </div>

      {showUpgradeModal && (
        <UpgradeModal requiredPlan="premium" onClose={() => setShowUpgradeModal(false)} />
      )}
    </div>
  );
};
