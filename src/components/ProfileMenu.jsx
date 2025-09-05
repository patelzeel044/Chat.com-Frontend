import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import {
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';

export default function ProfileMenu({avatar, logout}) {

      const navigate = useNavigate()

  return (
    <Menu as="div" className="relative">
        <MenuButton className="flex items-center gap-2 focus:outline-none">
          <img
            className="h-10 w-10 rounded-full flex-shrink-0 object-cover"
            src={avatar}
            alt="User profile"
          />
        </MenuButton>
        
        <MenuItems
          transition
          anchor="bottom end"
          className="z-50 w-48 origin-top-right rounded-lg border border-white/5 bg-dark p-1 text-sm/6 text-white shadow-lg shadow-black/10 focus:outline-none [--anchor-gap:8px]"
        >
          <MenuItem>
            <Link to="/profile"
              className="group flex w-full items-center gap-2 rounded-md px-3 py-2 hover:bg-gray-700 transition-colors"
            >
              <UserCircleIcon className="w-5 h-5 text-gray-400" />
              Profile
            </Link>
          </MenuItem>
          <MenuItem>
            <button
              onClick={logout}
              className="group flex w-full items-center gap-2 rounded-md px-3 py-2 hover:bg-gray-700 transition-colors"
            >
              <ArrowLeftOnRectangleIcon className="w-5 h-5 text-gray-400" />
              Logout
            </button>
          </MenuItem>
        </MenuItems>
      </Menu>
  );
}
