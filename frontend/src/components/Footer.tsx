import { Home, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border bg-card">
      <div className="container py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Home className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground">
                Rent<span className="text-primary">Ease</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your trusted platform for house and vehicle rentals. Find the perfect space or ride.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-foreground">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/listings?type=house" className="hover:text-primary transition-colors">{t('listings.houses')}</Link></li>
              <li><Link to="/listings?type=vehicle" className="hover:text-primary transition-colors">{t('listings.vehicles')}</Link></li>
              <li><Link to="/listings" className="hover:text-primary transition-colors">{t('home.categories.viewAll')}</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">{t('nav.dashboard')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-foreground">{t('footer.forOwners')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/add-listing" className="hover:text-primary transition-colors">{t('footer.listYourProperty')}</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">{t('footer.ownerDashboard')}</Link></li>
              <li><Link to="/profile" className="hover:text-primary transition-colors">{t('nav.profile')}</Link></li>
              <li><Link to="/favorites" className="hover:text-primary transition-colors">{t('nav.favorites')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-foreground">{t('footer.contact')}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> 
                <a href="mailto:support@rentease.com" className="hover:text-primary transition-colors">
                  support@rentease.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> 
                <a href="tel:+919876543210" className="hover:text-primary transition-colors">
                  +91 98765 43210
                </a>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary transition-colors">{t('footer.helpCenter')}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2024 RentEase. {t('footer.allRightsReserved')}
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link to="/profile" className="hover:text-primary transition-colors">{t('footer.privacyPolicy')}</Link>
            <Link to="/profile" className="hover:text-primary transition-colors">{t('footer.termsOfService')}</Link>
            <Link to="/profile" className="hover:text-primary transition-colors">{t('footer.aboutUs')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
