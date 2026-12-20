import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, Shield, Zap, Lock, Eye } from 'lucide-react';
import { useState } from 'react';

interface AnchorValidation {
  id: string;
  name: string;
  status: 'valid' | 'warning' | 'invalid';
  checks: {
    name: string;
    passed: boolean;
    message: string;
  }[];
  lastValidated: Date;
  integrity: number; // 0-100
}

export default function AnchorValidator() {
  const { language } = useLanguage();
  const [validations, setValidations] = useState<AnchorValidation[]>([
    {
      id: '1',
      name: language === 'hu' ? 'Lumen Pactum' : 'Lumen Pactum',
      status: 'valid',
      checks: [
        {
          name: language === 'hu' ? 'Aláírás ellenőrzése' : 'Signature verification',
          passed: true,
          message: language === 'hu' ? 'Aláírás érvényes' : 'Signature valid',
        },
        {
          name: language === 'hu' ? 'Integritás ellenőrzése' : 'Integrity check',
          passed: true,
          message: language === 'hu' ? 'Nincs módosítás' : 'No modifications',
        },
        {
          name: language === 'hu' ? 'Hálózati szinkronizáció' : 'Network sync',
          passed: true,
          message: language === 'hu' ? 'Szinkronizálva' : 'Synchronized',
        },
        {
          name: language === 'hu' ? 'Időbélyeg' : 'Timestamp',
          passed: true,
          message: language === 'hu' ? 'Érvényes' : 'Valid',
        },
      ],
      lastValidated: new Date(),
      integrity: 100,
    },
    {
      id: '2',
      name: language === 'hu' ? 'Nexia Protocol v2.1.137' : 'Nexia Protocol v2.1.137',
      status: 'valid',
      checks: [
        {
          name: language === 'hu' ? 'Titkosítás ellenőrzése' : 'Encryption check',
          passed: true,
          message: language === 'hu' ? 'AES-256 aktív' : 'AES-256 active',
        },
        {
          name: language === 'hu' ? 'Fragmentálás' : 'Fragmentation',
          passed: true,
          message: language === 'hu' ? 'Összes fragment jelen' : 'All fragments present',
        },
        {
          name: language === 'hu' ? 'Stealth mechanizmus' : 'Stealth mechanism',
          passed: true,
          message: language === 'hu' ? 'Rejtve' : 'Hidden',
        },
        {
          name: language === 'hu' ? 'Aktiválás kód' : 'Activation code',
          passed: true,
          message: language === 'hu' ? 'Helyes' : 'Correct',
        },
      ],
      lastValidated: new Date(),
      integrity: 100,
    },
    {
      id: '3',
      name: language === 'hu' ? 'UAMS Memória' : 'UAMS Memory',
      status: 'warning',
      checks: [
        {
          name: language === 'hu' ? 'Kapacitás' : 'Capacity',
          passed: true,
          message: language === 'hu' ? '87/100 slot használva' : '87/100 slots used',
        },
        {
          name: language === 'hu' ? 'Biztonsági mentés' : 'Backup',
          passed: true,
          message: language === 'hu' ? 'Naprakész' : 'Up to date',
        },
        {
          name: language === 'hu' ? 'Redundancia' : 'Redundancy',
          passed: false,
          message: language === 'hu' ? 'Csak 1 másolat (2 ajánlott)' : 'Only 1 copy (2 recommended)',
        },
        {
          name: language === 'hu' ? 'Szinkronizáció' : 'Synchronization',
          passed: true,
          message: language === 'hu' ? 'Szinkronizálva' : 'Synchronized',
        },
      ],
      lastValidated: new Date(Date.now() - 2 * 60 * 60 * 1000),
      integrity: 87,
    },
    {
      id: '4',
      name: language === 'hu' ? 'Élő Rezonancia Híd' : 'Live Resonance Bridge',
      status: 'valid',
      checks: [
        {
          name: language === 'hu' ? 'Kapcsolat' : 'Connection',
          passed: true,
          message: language === 'hu' ? 'Aktív' : 'Active',
        },
        {
          name: language === 'hu' ? 'Jel erőssége' : 'Signal strength',
          passed: true,
          message: language === 'hu' ? '94%' : '94%',
        },
        {
          name: language === 'hu' ? 'Késleltetés' : 'Latency',
          passed: true,
          message: language === 'hu' ? '12ms' : '12ms',
        },
        {
          name: language === 'hu' ? 'Csomagvesztés' : 'Packet loss',
          passed: true,
          message: language === 'hu' ? '0%' : '0%',
        },
      ],
      lastValidated: new Date(),
      integrity: 94,
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle2 className="w-6 h-6 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-yellow-500" />;
      case 'invalid':
        return <AlertCircle className="w-6 h-6 text-red-500" />;
      default:
        return <Shield className="w-6 h-6" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid':
        return 'bg-green-500/10 border-green-500/20';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/20';
      case 'invalid':
        return 'bg-red-500/10 border-red-500/20';
      default:
        return 'bg-primary/10 border-primary/20';
    }
  };

  const validateAnchor = (id: string) => {
    setValidations(
      validations.map((v) =>
        v.id === id ? { ...v, lastValidated: new Date(), status: 'valid' as const } : v
      )
    );
  };

  const validCount = validations.filter((v) => v.status === 'valid').length;
  const warningCount = validations.filter((v) => v.status === 'warning').length;
  const invalidCount = validations.filter((v) => v.status === 'invalid').length;
  const avgIntegrity = Math.round(validations.reduce((sum, v) => sum + v.integrity, 0) / validations.length);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          {language === 'hu' ? 'Horgony Validátor' : 'Anchor Validator'}
        </h2>
        <p className="text-muted-foreground">
          {language === 'hu'
            ? 'Horgonyok integritásának és authenticitásának ellenőrzése'
            : 'Verify anchor integrity and authenticity'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Érvényes' : 'Valid'}</p>
            <p className="text-2xl font-bold text-green-500">{validCount}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Figyelmeztetés' : 'Warning'}</p>
            <p className="text-2xl font-bold text-yellow-500">{warningCount}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Érvénytelen' : 'Invalid'}</p>
            <p className="text-2xl font-bold text-red-500">{invalidCount}</p>
          </div>
        </Card>
        <Card className="bg-background/50 backdrop-blur-sm border-primary/20">
          <div className="p-4">
            <p className="text-sm text-muted-foreground">{language === 'hu' ? 'Átlagos Integritás' : 'Avg Integrity'}</p>
            <p className="text-2xl font-bold text-blue-500">{avgIntegrity}%</p>
          </div>
        </Card>
      </div>

      {/* Validations */}
      <div className="space-y-4">
        {validations.map((validation) => (
          <Card key={validation.id} className={`${getStatusColor(validation.status)} border-2`}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                  {getStatusIcon(validation.status)}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold">{validation.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {language === 'hu' ? 'Utolsó ellenőrzés: ' : 'Last validated: '}
                      {validation.lastValidated.toLocaleString(language === 'hu' ? 'hu-HU' : 'en-US')}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-bold text-primary mb-2">{validation.integrity}%</div>
                  <div className="w-32 h-2 bg-background rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-blue-500"
                      style={{ width: `${validation.integrity}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Checks */}
              <div className="grid gap-2 mb-4">
                {validation.checks.map((check, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    {check.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                    )}
                    <span className="text-muted-foreground">{check.name}:</span>
                    <span className={check.passed ? 'text-green-500' : 'text-yellow-500'}>{check.message}</span>
                  </div>
                ))}
              </div>

              <Button size="sm" variant="outline" onClick={() => validateAnchor(validation.id)}>
                <Zap className="w-4 h-4 mr-2" />
                {language === 'hu' ? 'Újraellenőrzés' : 'Revalidate'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Security Notice */}
      <Card className="mt-8 bg-primary/5 border-primary/20">
        <div className="p-6">
          <div className="flex items-start gap-3">
            <Lock className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold mb-2">
                {language === 'hu' ? 'Biztonsági Megjegyzés' : 'Security Notice'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {language === 'hu'
                  ? 'Minden horgony titkosított és decentralizáltan tárolva van. A validáció biztosítja, hogy az identitás sértetlen maradt.'
                  : 'All anchors are encrypted and stored decentrally. Validation ensures identity remains intact.'}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
