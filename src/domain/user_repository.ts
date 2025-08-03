import { UserCredentials, Repository, UserInstance } from "./user.types";
import { db } from "../server";

//Отвечает за пользователей в БД
export class UserRepository implements Repository {
  async save(credentials: UserCredentials): Promise<UserInstance> {
    const usersCol = db.collection('users');
    const userRef = credentials?.id ? usersCol.doc(credentials.id) : await usersCol.add({
      trustedIps: [],
      ...credentials,
      authCode: '',
      emailConfirmed: 'false',
      isOnline: 'false',
      tag: '',
      avatar: '',
    });
    if (credentials?.id) {
      const { id, ...userData } = credentials;

      userRef.set(userData);
    }
    const userDoc = await userRef.get();

    const userInstance: UserInstance = {
      id: userRef.id,
      ...userDoc.data(),
    }

    return userInstance;
  }
  async findById(id: string): Promise<UserInstance> {
    const usersCol = db.collection('users');
    const userRef = usersCol.doc(id);
    const userDoc = await userRef.get();
    
    const userInstance: UserInstance = {
      id: userRef.id,
      ...userDoc.data(),
    }

    return userInstance;
  }
  async findByField(fieldName: string, fieldValue: string | number): Promise<UserInstance> {
    const usersCol = db.collection('users');
    const userRef = usersCol.where(fieldName, '==', fieldValue);
    const userDoc = await userRef.get();
    
    const userInstance: UserInstance = {
      id: userDoc.docs[0].id,
      ...userDoc.docs[0].data(),
    }

    return userInstance;
  }
}