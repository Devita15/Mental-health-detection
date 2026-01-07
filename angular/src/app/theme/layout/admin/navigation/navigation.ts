export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group' | 'nop';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;
  roles?: string[];
  badge?: {
    title?: string;
    type?: string;
  };
  children?: NavigationItem[];
}
export const NavigationItems: NavigationItem[] = [
  {
    id: 'dashboard-admin',
    title: 'Dashboard',
    type: 'collapse',
    classes: 'nav-item',
    icon: 'feather icon-home',
    roles: ['Admin','Doctor'] ,
    children: [
      {
        id: 'dashboard',
        title: 'Admin/Super Admin',
        type: 'item',
        breadcrumbs: false,
        classes: 'nav-item',
        url: '/analytics',
        roles: ['Admin','Doctor'] 
      },
      {
        id: 'dashboard-teacher',
        title: 'Teacher',
        type: 'item',
        classes: 'nav-item',
        url: '/teacher',  
        icon: 'feather icon-home',
        roles: ['Admin','Doctor'] ,
      },
      {
        id: 'dashboard-branch-admin',
        title: 'Branch-Admin',
        type: 'item',
        breadcrumbs: false,
        classes: 'nav-item',
        url: '/branch-admin',  
        icon: 'feather icon-home',
        roles: ['Admin','Doctor'] ,
      },
      {
        id: 'dashboard-branch-admin',
        title: 'Counsellor',
        type: 'item',
        breadcrumbs: false,
        classes: 'nav-item',
        url: '/counsellor',  
        icon: 'feather icon-home',
        roles: ['Admin','Doctor'] ,
      }
    ]
  },  
{
  id: 'User',
  title: 'User Management',
  type: 'collapse',
  classes: 'nav-item',
  icon:'feather icon-users',
  roles:['Admin','Doctor'] ,
  children:[
    {
      id: 'users',
      title: 'Add Users',
      type: 'item',
      classes: 'nav-item',
      url: '/users',
      // roles: ['Super Admin', 'Branch Admin','Counsellor']
    },
    {
      id:'manage_users',
      title: 'Manage Users',
      type:'item',
      classes:'nav-item',
      url:'/manage_users',
      // roles:['Super Admin','Branch Admin','Counsellor']
    },
  ]
},
{
  id: 'navigation',
  title: 'Institute',
  type: 'group',
  icon: 'feather icon-home',
 
},
  {
    id: 'dashboard-teacher',
    title: 'Teacher',
    type: 'item',
    classes: 'nav-item',
    url: '/teacher',  
    icon: 'feather icon-home',
    roles: ['Admin','Doctor'] ,
  },
  {
    id: 'Appointments',
    title: 'Appointments',
    type: 'collapse',
    classes: 'nav-item',
    icon:'feather icon-users',
    roles:['Admin','Doctor'] ,
    children:[
      // {
      //   id: 'addbranch',
      //   title: 'create Branch',
      //   type: 'item',
      //   classes: 'nav-item',
      //   url: '/addbranch',
      //   roles: ['Super Admin', 'admin']
      // },
      {
        id: 'appointmentsList',
        title: 'All Appointments',
        type: 'item',
        classes: 'nav-item',
        url: '/branchlist',
        roles: ['Admin','Doctor'] 
      },
    ]
  },
 
];
