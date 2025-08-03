  //Некоторые поля лишние
export interface UserCredentials {
  id?: string | number,
  first_name: string,
  last_name: string,
  email: string,
  phone?: string,
  password?: string,
  status?: 'active' | 'banned',
  city: string,
  country: string,
  balance?: number,
  confirm_id?: string,
  email_confirmed?: string,
  auth_code?: string,
  authCode?: string,
  birth_date: string, //FORMAT: 1999-04-20
  gender: 'male' | 'female',
}

export interface Message {
  id: string,
  authorId: string,
  message: string,
  createdAt?: string,
  updatedAt?: string,
  readedBy?: string[], //Массив айди пользователей
}

export interface Chat {
  id?: string, //Создается автоматически Firebase
  messages: Message[],
}

export interface UserInstance {
  id: string,
  firstName: string,
  lastName: string,
  password: string,
  avatar?: string,
  email: string,
  authCode: string,
  isOnline: 'true' | 'false',
  emailConfirmed: 'true' | 'false',
}

export interface Repository {
  save(credentials: any): any,
  findById(id: string): any,
  findByField(fieldName: string, fieldValue: string | number): any,
}