import type { ScreenRoute } from '../types'
import Login from './Login'
import Home from './Home'
import Products from './Products'
import Product from './Product'

export const routes: ScreenRoute[] = [
  { code: 'P1-01', title: 'เข้าสู่ระบบ', path: '/stk/login', Component: Login },
  { code: 'P1-03', title: 'หน้าหลัก — Bank Studio', path: '/stk/home', Component: Home },
  { code: 'P1-04', title: 'รายการสินค้า', path: '/stk/products', Component: Products },
  { code: 'P1-05', title: 'รายละเอียดสินค้า + ล็อต', path: '/stk/product', Component: Product },
]
