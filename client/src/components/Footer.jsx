import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <footer className="site-shell mt-40 w-full text-gray-300">
      <div className="section-shell flex flex-col gap-10 border-b border-gray-500 pb-14 md:flex-row md:items-start md:justify-between">
        <div className="md:max-w-96">
          <img className="h-11" src={assets.logo} alt="logo" />
          <p className="mt-6 text-sm">
            Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.
          </p>
          <div className="flex items-center gap-2 mt-4">
            <img src={assets.googlePlay} alt="google play" className="h-10 w-auto" />
            <img src={assets.appStore} alt="app store" className="h-9 w-auto" />
          </div>
        </div>
        <div className="flex flex-1 flex-wrap items-start gap-12 md:justify-end md:gap-24">
          <div>
            <h2 className="font-semibold mb-5">Company</h2>
            <ul className="text-sm space-y-2">
              <li><a href="#">Home</a></li>
              <li><a href="#">About us</a></li>
              <li><a href="#">Contact us</a></li>
              <li><a href="#">Privacy policy</a></li>
            </ul>
          </div>
          <div>
            <h2 className="font-semibold mb-5">Get in touch</h2>
            <div className="text-sm space-y-2">
              <p>+1-234-567-890</p>
              <p>contact@example.com</p>
            </div>
          </div>
        </div>
      </div>
      <p className="section-shell pt-4 text-center text-sm pb-5">
        Copyright {new Date().getFullYear()} (c) GreatStack. All rights reserved.
      </p>
    </footer>
  )
}

export default Footer
