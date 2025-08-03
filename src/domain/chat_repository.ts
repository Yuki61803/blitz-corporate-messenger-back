import { Repository, UserInstance, Chat } from "./user.types";
import { db } from "../server";


//Отвечает за сохранение чатов в БД
export class ChatRepository implements Repository {
  async save(credentials: Chat): Promise<Chat> {
    const chatsCol = db.collection('chats');
    const chatRef = credentials?.id ? chatsCol.doc(credentials.id) : await chatsCol.add({
      type: 'dialog', //Тип чата по умолчанию. Может быть dialog || group
      ...credentials, //...credentials может перезаписать тип выше
    });
    if (credentials?.id) {
      const { id, ...userData } = credentials;

      chatRef.set(userData);
    }
    const chatDoc = await chatRef.get();

    const chatInstance: Chat = {
      id: chatRef.id,
      ...chatDoc.data(),
    }

    return chatInstance;
  }
  async findById(id: string): Promise<UserInstance> {
    const usersCol = db.collection('chats');
    const userRef = usersCol.doc(id);
    const userDoc = await userRef.get();
    
    const userInstance: UserInstance = {
      id: userRef.id,
      ...userDoc.data(),
    }

    return userInstance;
  }
  async findByField(fieldName: string, fieldValue: string | number): Promise<UserInstance> {
    const usersCol = db.collection('chats');
    const userRef = usersCol.where(fieldName, '==', fieldValue);
    const userDoc = await userRef.get();
    
    const userInstance: UserInstance = {
      id: userDoc.docs[0].id,
      ...userDoc.docs[0].data(),
    }

    return userInstance;
  }
  async findManyByArrayField(fieldName: string, fieldValue: string | number): Promise<any> {
    const usersCol = db.collection('chats');
    const userRef = usersCol.where(fieldName, 'array-contains', fieldValue);
    const userDoc = await userRef.get();
    
    let chats = [];

    for (let doc of userDoc.docs) {
      chats.push({
        id: doc.id,
        ...doc.data(),
      });
    }

    return chats;
  }
}