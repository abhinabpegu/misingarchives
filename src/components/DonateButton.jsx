import React, { useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'

const RAZORPAY_PAYMENT_BUTTON_ID = 'pl_T8BCDbnyoQOfMM'

export default function DonateButton() {
  const { isDarkMode } = useTheme()
  const formRef = useRef(null)

  useEffect(() => {
    if (!formRef.current) return
    if (formRef.current.querySelector('script')) return

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js'
    script.dataset.payment_button_id = RAZORPAY_PAYMENT_BUTTON_ID
    script.async = true

    formRef.current.appendChild(script)
  }, [])

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px 12px',
        borderRadius: '12px',
        backgroundColor: isDarkMode ? '#F5F3F0' : '#EEF0FA',
        border: isDarkMode
          ? '1.5px solid rgba(232, 168, 159, 0.45)'
          : '1.5px solid rgba(86, 97, 179, 0.38)',
        boxShadow: isDarkMode
          ? '0 6px 18px rgba(0, 0, 0, 0.35)'
          : '0 6px 18px rgba(86, 97, 179, 0.16)',
      }}
    >
      <form ref={formRef} style={{ margin: 0, display: 'flex', alignItems: 'center' }} />
    </div>
  )
}