import type { Access, CollectionConfig, EmailField } from 'payload'

const staffOnly: Access = ({ req }) => req.user?.collection === 'admins'
const throughPortfolio: Access = ({ req }) => req.context.portfolioSubmission === true || req.user?.collection === 'admins'
const access = { create: throughPortfolio, read: staffOnly, update: staffOnly, delete: staffOnly }
const validateEmail: EmailField['validate'] = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) || 'Enter a valid email address.'

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: { group: 'Portfolio inbox', useAsTitle: 'email', defaultColumns: ['firstName', 'lastName', 'email', 'createdAt'] },
  access,
  fields: [
    { name: 'firstName', type: 'text', required: true, maxLength: 80 },
    { name: 'lastName', type: 'text', maxLength: 80 },
    { name: 'email', type: 'email', required: true, validate: validateEmail },
    { name: 'message', type: 'textarea', required: true, minLength: 10, maxLength: 3000 },
  ],
}

export const NewsletterSignups: CollectionConfig = {
  slug: 'newsletter-signups',
  admin: { group: 'Portfolio inbox', useAsTitle: 'email', defaultColumns: ['email', 'createdAt'] },
  access,
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, validate: validateEmail, hooks: {
      beforeValidate: [({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value],
    } },
  ],
}
