import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { ArrowRight } from 'lucide-react';
import logo from '@/assets/NordiScript.svg';
import { LandingLayout } from '@/components/landing/LandingLayout';
import { handleError } from '@/lib/errorHandler';
import { AuthForm } from '@/components/get-started/AuthForm';
import { StudentOfferSection } from '@/components/get-started/StudentOfferSection';
import { PricingSection } from '@/components/get-started/PricingSection';

export default function GetStarted() {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setHasScrolled(true);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleAuthSubmit = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast({
              title: t('auth.loginFailed'),
              description: t('auth.wrongCredentials'),
              variant: 'destructive',
            });
          } else {
            handleError(error, "auth", (key) => toast({
              title: t('common.error'),
              description: t(key),
              variant: 'destructive',
            }));
          }
        }
      } else {
        const { error } = await signUp(email, password, fullName);
        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              title: t('auth.userExists'),
              description: t('auth.userExistsDescription'),
              variant: 'destructive',
            });
          } else {
            handleError(error, "auth", (key) => toast({
              title: t('auth.signupFailed'),
              description: t(key),
              variant: 'destructive',
            }));
          }
        } else {
          toast({
            title: t('auth.signupSuccess'),
            description: t('auth.signupSuccessDescription'),
          });
        }
      }
    } catch {
      toast({
        title: t('auth.somethingWrong'),
        description: t('auth.tryAgainLater'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudentPayment = () => {
    toast({
      title: t('getStarted.studentAccess'),
      description: t('getStarted.paymentComingSoon'),
    });
  };

  return (
    <LandingLayout>
      {/* Hero with Login */}
      <section className="pt-28 pb-16 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <div className="flex justify-center mb-8">
              <img 
                src={logo} 
                alt="NordiScript" 
                className="h-12 cursor-pointer"
                onClick={() => navigate('/')}
              />
            </div>
            
            <AuthForm
              isLogin={isLogin}
              setIsLogin={setIsLogin}
              onSubmit={handleAuthSubmit}
              isLoading={isLoading}
            />

            {/* Scroll indicator to pricing */}
            <div className={`mt-8 text-center ${hasScrolled ? '' : 'animate-bounce'}`}>
              <button 
                onClick={() => document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex flex-col items-center gap-2 mx-auto text-muted-foreground hover:text-primary transition-colors"
              >
                <span className="text-sm font-medium">{t('getStarted.seePricesAndPlans')}</span>
                <ArrowRight className="h-5 w-5 rotate-90" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <StudentOfferSection onPaymentClick={handleStudentPayment} />
      <PricingSection />
    </LandingLayout>
  );
}
