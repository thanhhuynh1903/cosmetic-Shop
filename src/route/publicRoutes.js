import Home from '../page/Home/Home';
import Shoppingpage from '../page/Shoppingpage';
import Blog from '../page/Blog/Blog';
import About from '../page/About/About';
import Content from '../page/Content/Content';
import TotalComponents from '../components/layouts/TotalComponents/TotalComponents';
import ProductDetail from '../page/ProductDetail';
import Checkout from '../page/Checkout';
import CompleteOrder from '../page/CompleteOrder/CompleteOrder';
import ErrorPage from '../page/ErrorPage/ErrorPage';
import BlogPost from '../page/Blog/BlogDetail/BlogDetai';
import SnapShop from '../page/SnapShop/SnapShop';
import Wishlist from '../page/Wishlist/Wishlist';
import Orders from '../page/Orders/Orders';
import { hasHF } from '../util/hf';
const publicRoutes = [
  {
    path: '/',
    component: TotalComponents,
    title: 'Home',
  },
  {
    path: '/products',
    component: Shoppingpage,
    title: 'Products',
  },
  {
    path: '/products/:id',
    component: ProductDetail,
    title: 'Products Detail',
  },
  {
    path: '/blog/:id',
    component: BlogPost,
    title: 'Blog',
  },
  {
    path: '/wishlist',
    component: Wishlist,
    title: 'Wishlist',
  },
  {
    path: '/orders',
    component: Orders,
    title: 'My orders',
  },
  {
    path: '/checkout',
    component: Checkout,
    title: 'Checkout',
  },
  {
    path: '/blog',
    component: Blog,
    title: 'Blog',
  },
  {
    path: '/about',
    component: About,
    title: 'About',
  },
  {
    path: '/contact',
    component: Content,
    title: 'Content',
  },
  {
    path: '/complete',
    component: CompleteOrder,
    title: 'CompleteOrder',
  },
  {
    path: '/error',
    component: ErrorPage,
    title: 'ErrorPage',
  },
];

// AI pages exist only when AI is enabled (see util/hf.js).
if (hasHF) publicRoutes.push({ path: '/snap', component: SnapShop, title: 'Snap & Shop' });

export default publicRoutes;
