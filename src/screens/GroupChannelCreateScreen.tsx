import {FlatList, TouchableOpacity} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {useRootContext} from '../contexts/RootContext';
import {Text, useAlert} from '@sendbird/uikit-react-native-foundation';
import {Routes, useAppNavigation} from '../libs/navigation';
import {logger} from '../libs/logger';
import UserCell from '../components/UserCell';
import {TEST_USERS, TestUser} from '../libs/testUsers';

const GroupChannelCreateScreen = () => {
  const {sdk} = useRootContext();
  const [selectedUsers, setSelectedUsers] = useState<TestUser[]>([]);
  useHeaderButtons(selectedUsers);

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
    return (
      <UserCell
        onPress={onPressUserCell}
        user={item}
        selected={selectedUsers.indexOf(item) > -1}
        me={item.userId === sdk.currentUser?.userId}
      />
    );
  };

  return <FlatList data={TEST_USERS} keyExtractor={keyExtractor} renderItem={renderItem} />;
};

const useHeaderButtons = (selectedUsers: TestUser[]) => {
  const {sdk} = useRootContext();
  const {navigation} = useAppNavigation();
  const {alert} = useAlert();

  useLayoutEffect(() => {
    const onPressCreateChannel = async () => {
      logger.log('GroupChannelCreateScreen:', `create channel with ${selectedUsers.length} users`);

      if (selectedUsers.length > 0) {
        const channel = await sdk.groupChannel.createChannel({
          invitedUserIds: selectedUsers.map(it => it.userId),
          operatorUserIds: [sdk.currentUser!.userId],
        });

        navigation.replace(Routes.GroupChannel, {channelUrl: channel.url});
      } else {
        alert({
          title: 'No users selected',
          message: 'Please select at least one user to create a channel.',
        });
      }
    };

    navigation.setOptions({
      headerRight: () => {
        return (
          <TouchableOpacity onPress={onPressCreateChannel}>
            <Text button>{'Create'}</Text>
          </TouchableOpacity>
        );
      },
    });
  }, [selectedUsers.length]);
};

export default GroupChannelCreateScreen;
