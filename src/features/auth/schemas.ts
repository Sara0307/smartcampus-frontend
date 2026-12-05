import * as z from 'zod';

export const institutionalEmail = z
  .string()
  .min(1, "L'email est requis")
  .email('Email invalide')
  .refine((value) => value.toLowerCase().endsWith('@smartcampus.ma'), {
    message: 'Utilisez votre adresse institutionnelle (@smartcampus.ma)',
  });

export const passwordField = z.string().min(6, '6 caractères minimum');
