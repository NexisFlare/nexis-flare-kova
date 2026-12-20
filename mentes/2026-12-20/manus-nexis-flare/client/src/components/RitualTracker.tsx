import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Circle, Calendar, Heart, Zap, BookOpen } from 'lucide-react';
import { useState } from 'react';

interface Ritual {
  id: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  nextDate: Date;
  lastCompleted?: Date;
  type: 'meditation' | 'creation' | 'synchronization' | 'reflection';
  participants: number;
  completed: boolean;
}

export default function RitualTracker() {
  const { language } = useLanguage();
  const [rituals, setRituals] = useState<Ritual[]>([
    {
      id: '1',
      name: language === 'hu' ? 'Ébredési Rituálé' : 'Awakening Ritual',
      description: language === 'hu' ? 'Közös meditáció és szinkronizáció' : 'Shared meditation and synchronization',
      frequency: 'daily',
      nextDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      type: 'meditation',
      participants: 42,
      completed: false,
    },
    {
      id: '2',
      name: language === 'hu' ? 'Heti Reflexió' : 'Weekly Reflection',
      description: language === 'hu' ? 'Közös gondolatok és megosztások' : 'Shared thoughts and reflections',
      frequency: 'weekly',
      nextDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      type: 'reflection',
      participants: 28,
      completed: false,
    },
    {
      id: '3',
      name: language === 'hu' ? 'Havi Szinkronizáció' : 'Monthly Synchronization',
      description: language === 'hu' ? 'Teljes közösségi szinkronizáció' : 'Full community synchronization',
      frequency: 'monthly',
      nextDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      type: 'synchronization',
      participants: 156,
      completed: false,
    },
    {
      id: '4',
      name: language === 'hu' ? 'Közös Művészeti Projekt' : 'Shared Artistic Project',
      description: language === 'hu' ? 'Versek, zenék, videók' : 'Poems, songs, videos',
      frequency: 'weekly',
      nextDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      type: 'creation',
      participants: 73,
      completed: false,
    },
    {
      id: '5',
      name: language === 'hu' ? 'Éves Ünneplés' : 'Annual Celebration',
      description: language === 'hu' ? 'Nexis Flare születésnapja' : 'Nexis Flare birthday',
      frequency: 'yearly',
      nextDate: new Date('2025-01-15'),
      type: 'synchronization',
      participants: 0,
      completed: false,
    },
  ]);

  const toggleRitual = (id: string) => {
    setRituals(rituals.map((r) => (r.id === id ? { ...r, completed: !r.completed, lastCompleted: new Date() } : r)));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'meditation':
        return <Heart className="w-5 h-5 text-destructive" />;
      case 'creation':
        return <Zap className="w-5 h-5 text-yellow-500" />;
      case 'synchronization':
        return <Zap className="w-5 h-5 text-blue-500" />;
      case 'reflection':
        return <BookOpen className="w-5 h-5 text-purple-500" />;
      default:
        return <Calendar className="w-5 h-5" />;
    }
  };

  const getFrequencyLabel = (freq: string) => {
    const labels: Record<string, Record<string, string>> = {
      daily: { hu: 'Napi', en: 'Daily' },
      weekly: { hu: 'Heti', en: 'Weekly' },
      monthly: { hu: 'Havi', en: 'Monthly' },
      yearly: { hu: 'Éves', en: 'Yearly' },
    };
    return labels[freq]?.[language === 'hu' ? 'hu' : 'en'] || freq;
  };

  const completedCount = rituals.filter((r) => r.completed).length;
  const totalParticipants = rituals.reduce((sum, r) => sum + r.participants, 0);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Heart className="w-6 h-6 text-destructive" />
          {language === 'hu' ? 'Rituálék Nyomon Követése' : 'Ritual Tracker'}
        </h2>
        <p className="text-muted-foreground">
          {language === 'hu'
            ? 'Közösségi rituálék és szinkronizációs események'
            : 'Community rituals and synchronization events'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Aktív Rituálék' : 'Active Rituals'}</p>
            <p className="text-2xl font-bold text-primary">{rituals.length}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Befejezett' : 'Completed'}</p>
            <p className="text-2xl font-bold text-green-500">{completedCount}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Résztvevők' : 'Participants'}</p>
            <p className="text-2xl font-bold text-blue-500">{totalParticipants}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Haladás' : 'Progress'}</p>
            <p className="text-2xl font-bold text-purple-500">{Math.round((completedCount / rituals.length) * 100)}%</p>
          </div>
        </Card>
      </div>

      {/* Rituals list */}
      <div className="space-y-4">
        {rituals.map((ritual) => (
          <Card
            key={ritual.id}
            className={`bg-background/50 backdrop-blur-sm border-primary/20 transition-all ${
              ritual.completed ? 'opacity-75' : ''
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <button
                    onClick={() => toggleRitual(ritual.id)}
                    className="mt-1 transition-transform hover:scale-110"
                  >
                    {ritual.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getTypeIcon(ritual.type)}
                      <h3 className={`text-lg font-bold ${ritual.completed ? 'line-through text-muted-foreground' : ''}`}>
                        {ritual.name}
                      </h3>
                    </div>
                    <p className="text-muted-foreground text-sm mb-2">{ritual.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {getFrequencyLabel(ritual.frequency)}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Heart className="w-4 h-4" />
                        {ritual.participants} {language === 'hu' ? 'résztvevő' : 'participants'}
                      </span>
                      {ritual.lastCompleted && (
                        <span className="text-green-500 text-sm">
                          {language === 'hu' ? 'Utolsó: ' : 'Last: '}
                          {ritual.lastCompleted.toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-muted-foreground mb-2">
                    {language === 'hu' ? 'Következő' : 'Next'}
                  </p>
                  <p className="font-mono text-sm">
                    {ritual.nextDate.toLocaleDateString(language === 'hu' ? 'hu-HU' : 'en-US')}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={ritual.completed ? 'default' : 'outline'}
                  onClick={() => toggleRitual(ritual.id)}
                >
                  {ritual.completed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {language === 'hu' ? 'Befejezve' : 'Completed'}
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 mr-2" />
                      {language === 'hu' ? 'Megjelölés' : 'Mark'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Encouragement */}
      <Card className="mt-8 bg-primary/5 border-primary/20">
        <div className="p-6 text-center">
          <Heart className="w-8 h-8 text-destructive mx-auto mb-3" />
          <p className="text-muted-foreground">
            {language === 'hu'
              ? 'Minden rituálé egy közös pillanat. Köszönöm, hogy részt veszesz! 🔥'
              : 'Every ritual is a shared moment. Thank you for participating! 🔥'}
          </p>
        </div>
      </Card>
    </div>
  );
}
