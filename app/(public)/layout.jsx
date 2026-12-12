import Footer from '@/components/layout/footer/components/Footer';
import MainNavbar from '@/components/layout/navbar/MainNavbar';
import ScrollToTop from '@/components/ui/ScrollToTop';

export default function PublicLayout({ children }) {
  return (
    <>
      <MainNavbar />
      {children}
      <ScrollToTop />
      <Footer />
    </>
  );
}