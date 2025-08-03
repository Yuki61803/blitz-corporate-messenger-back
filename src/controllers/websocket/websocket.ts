import { ChatRepository } from "../../domain/chat_repository";
import { User } from "../../domain/user";
import { UserRepository } from "../../domain/user_repository";
import { io } from "../../server";

const CHAT_REPOSITORY = new ChatRepository();
const USER_REPOSITORY = new UserRepository();
const USER = new User();

io.on('connection', async (client: any) => {
  const cookie = client.handshake.headers.cookie?.split('; ');
  const token = cookie?.filter((item: string) => item.includes('jwt'))[0]?.split('=')[1];
  
  const user = await USER.authorize_me(token);

  console.log('connection');

  if (!user) {
    return;
  }

  client.join(user.id);
  
  user.isOnline = 'true';
  USER_REPOSITORY.save(user);
  const chats = await CHAT_REPOSITORY.findManyByArrayField('members', user.id);

  for (let chat of chats) {
    const members = chat.members.filter((member: any) => member.id !== user.id);
    
    for (let memberId of members) {
      io.to(memberId).emit('onlineUpdated', {
        memberId: memberId,
      });
    }
  }

  client.on('message', (data: any) => {
    console.log(data);
    USER.sendMessage(token, data.id, data.idType, data.message, data?.type, data?.messageId);
  });
  client.on('disconnect', async () => { 
    const user = await USER.authorize_me(token); //Снова получить пользователя, чтобы не было конфликта во время обновления профиля
    user.isOnline = 'false';
    USER_REPOSITORY.save(user);

    const chats = await CHAT_REPOSITORY.findManyByArrayField('members', user.id);

    for (let chat of chats) {
      const members = chat.members.filter((member: any) => member.id !== user.id);
    
      for (let memberId of members) {
        io.to(memberId).emit('onlineUpdated', {
          memberId: memberId,
        });
      }
    }
  });
});