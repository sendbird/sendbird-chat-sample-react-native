import {FlatList, TouchableOpacity} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {useRootContext} from '../contexts/RootContext';
import {Text, useAlert} from '@sendbird/uikit-react-native-foundation';
import {Routes, useAppNavigation} from '../libs/navigation';
import {logger} from '../libs/logger';
import UserCell from '../components/UserCell';
import {TEST_USERS, TestUser} from '../libs/testUsers';
import {GroupChannel} from '@sendbird/chat/groupChannel';

const GroupChannelInviteScreen = () => {
  const {sdk} = useRootContext();
  const {navigation, params} = useAppNavigation();

  const [selectedUsers, setSelectedUsers] = useState<TestUser[]>([]);
  const [channel, setChannel] = useState<GroupChannel>();

  useHeaderButtons(selectedUsers, channel);

  useEffect(() => {
    const initialFetch = async () => {
      if (!params?.channelUrl) {
        navigation.goBack();
      } else {
        const channel = await sdk.groupChannel.getChannel(params.channelUrl);
        setChannel(channel);
      }
    };

    initialFetch();
  }, []);

  const keyExtractor = (item: TestUser) => item.userId;
  const onPressUserCell = (user: TestUser) => {
    setSelectedUsers(([...draft]) => {
      const index = draft.indexOf(user);
      if (index > -1) {
        draft.splice(index, 1);
      } else {
        draft.push(user);
      }
      return draft;
    });
  };
  const renderItem = ({item}: {item: TestUser}) => {
    if (!channel) return null;

    return (
      <UserCell
        onPress={onPressUserCell}
        user={item}
        selected={selectedUsers.indexOf(item) > -1 || channel.members.findIndex(it => it.userId === item.userId) > -1}
        me={item.userId === sdk.currentUser?.userId}
      />
    );
  };

  return <FlatList data={TEST_USERS} keyExtractor={keyExtractor} renderItem={renderItem} />;
};

const useHeaderButtons = (selectedUsers: TestUser[], channel?: GroupChannel) => {
  const {navigation} = useAppNavigation();
  const {alert} = useAlert();

  useLayoutEffect(() => {
    const onPressInviteUsers = async () => {
      logger.log('GroupChannelInviteScreen:', `invite ${selectedUsers.length} users`);

      if (selectedUsers.length > 0 && channel) {
        await channel.inviteWithUserIds(selectedUsers.map(it => it.userId));

        navigation.navigate(Routes.GroupChannel, {channelUrl: channel.url});
      } else {
        alert({
          title: 'No users selected',
          message: 'Please select at least one user to invite.',
        });
      }
    };

    navigation.setOptions({
      headerRight: () => {
        return (
          <TouchableOpacity onPress={onPressInviteUsers}>
            <Text button>{'Invite'}</Text>
          </TouchableOpacity>
        );
      },
    });
  }, [selectedUsers.length]);
};

export default GroupChannelInviteScreen;
