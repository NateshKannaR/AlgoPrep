function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface SeedProblem {
  sheetSlug: string;
  order: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  statement: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  approach: string;
  solution: string;
  videoUrl?: string;
  leetcodeUrl?: string;
}

export function makeSlug(sheetSlug: string, title: string): string {
  return `${sheetSlug}-${slugify(title)}`;
}

export const detailedProblems: Omit<SeedProblem, "sheetSlug" | "order">[] = [
  {
    title: "Two Sum",
    difficulty: "Easy",
    topic: "Arrays",
    statement: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "Only one valid answer exists."],
    approach: `Use a hash map to store each number and its index as you iterate. For each element, check if \`target - nums[i]\` exists in the map. If yes, return both indices. This reduces time from O(n²) to O(n).`,
    solution: `\`\`\`python
def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
\`\`\`

**Time:** O(n) | **Space:** O(n)`,
    videoUrl: "https://www.youtube.com/embed/KLlXCFG5TdA",
    leetcodeUrl: "https://leetcode.com/problems/two-sum/",
  },
  {
    title: "Largest Element in an Array",
    difficulty: "Easy",
    topic: "Arrays",
    statement: `Given an array \`arr\` of size \`N\`, find the largest element in the array.`,
    examples: [
      { input: "arr = [1, 8, 7, 56, 90]", output: "90" },
      { input: "arr = [5, 5, 5, 5]", output: "5" },
    ],
    constraints: ["1 <= N <= 10^5", "-10^9 <= arr[i] <= 10^9"],
    approach: `Initialize \`maxVal\` with the first element. Traverse the array once and update \`maxVal\` whenever a larger element is found.`,
    solution: `\`\`\`python
def largestElement(arr):
    maxVal = arr[0]
    for num in arr:
        if num > maxVal:
            maxVal = num
    return maxVal
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/37OWobBd5EM",
  },
  {
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    topic: "Array",
    statement: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i\`th day. Return the maximum profit you can achieve from one transaction (buy one and sell one share).`,
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy on day 2 (price=1) and sell on day 5 (price=6), profit = 6-1 = 5." },
      { input: "prices = [7,6,4,3,1]", output: "0" },
    ],
    constraints: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
    approach: `Track the minimum price seen so far and the maximum profit. At each day, update min price and compute profit if sold today.`,
    solution: `\`\`\`python
def maxProfit(prices):
    min_price = float('inf')
    max_profit = 0
    for price in prices:
        min_price = min(min_price, price)
        max_profit = max(max_profit, price - min_price)
    return max_profit
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/eMSfBgbiEjk",
    leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
  },
  {
    title: "Maximum Subarray",
    difficulty: "Medium",
    topic: "Array",
    statement: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.`,
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "Subarray [4,-1,2,1] has the largest sum 6." },
      { input: "nums = [1]", output: "1" },
    ],
    constraints: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
    approach: `Kadane's Algorithm: maintain current sum and max sum. If current sum becomes negative, reset it to 0.`,
    solution: `\`\`\`python
def maxSubArray(nums):
    curr = max_sum = nums[0]
    for i in range(1, len(nums)):
        curr = max(nums[i], curr + nums[i])
        max_sum = max(max_sum, curr)
    return max_sum
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/w_KEocd__20",
    leetcodeUrl: "https://leetcode.com/problems/maximum-subarray/",
  },
  {
    title: "Reverse a Linked List",
    difficulty: "Easy",
    topic: "Linked List",
    statement: `Given the head of a singly linked list, reverse the list and return the reversed list.`,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
    ],
    constraints: ["The number of nodes is in the range [0, 5000]", "-5000 <= Node.val <= 5000"],
    approach: `Use three pointers: prev, curr, and next. Iteratively reverse links while traversing the list.`,
    solution: `\`\`\`python
def reverseList(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/iRtLEoL-r-g",
    leetcodeUrl: "https://leetcode.com/problems/reverse-linked-list/",
  },
  {
    title: "Detect Cycle in Linked List",
    difficulty: "Easy",
    topic: "Linked List",
    statement: `Given \`head\`, the head of a linked list, determine if the linked list has a cycle in it.`,
    examples: [
      { input: "head = [3,2,0,-4], pos = 1", output: "true" },
      { input: "head = [1], pos = -1", output: "false" },
    ],
    constraints: ["The number of nodes is in the range [0, 10^4]"],
    approach: `Floyd's Cycle Detection (slow & fast pointers). If they meet, a cycle exists.`,
    solution: `\`\`\`python
def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/354J83hX7RI",
    leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle/",
  },
  {
    title: "Contains Duplicate",
    difficulty: "Easy",
    topic: "Array",
    statement: `Given an integer array \`nums\`, return \`true\` if any value appears at least twice, and \`false\` if every element is distinct.`,
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" },
    ],
    constraints: ["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
    approach: `Insert elements into a hash set. If an element already exists in the set, return true.`,
    solution: `\`\`\`python
def containsDuplicate(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False
\`\`\`

**Time:** O(n) | **Space:** O(n)`,
    videoUrl: "https://www.youtube.com/embed/3OamzN90kPg",
    leetcodeUrl: "https://leetcode.com/problems/contains-duplicate/",
  },
  {
    title: "3Sum",
    difficulty: "Medium",
    topic: "Array",
    statement: `Given an integer array \`nums\`, return all the triplets \`[nums[i], nums[j], nums[k]]\` such that \`i != j\`, \`i != k\`, and \`j != k\`, and \`nums[i] + nums[j] + nums[k] == 0\`.`,
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
    ],
    constraints: ["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"],
    approach: `Sort the array. Fix one element and use two pointers for the remaining pair. Skip duplicates.`,
    solution: `\`\`\`python
def threeSum(nums):
    nums.sort()
    result = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i-1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total == 0:
                result.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l+1]: l += 1
                while l < r and nums[r] == nums[r-1]: r -= 1
                l += 1; r -= 1
            elif total < 0:
                l += 1
            else:
                r -= 1
    return result
\`\`\`

**Time:** O(n²) | **Space:** O(1) excluding output`,
    videoUrl: "https://www.youtube.com/embed/onLoS6Kh6BM",
    leetcodeUrl: "https://leetcode.com/problems/3sum/",
  },
  {
    title: "Merge Intervals",
    difficulty: "Medium",
    topic: "Intervals",
    statement: `Given an array of \`intervals\` where \`intervals[i] = [start, end]\`, merge all overlapping intervals.`,
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" },
    ],
    constraints: ["1 <= intervals.length <= 10^4"],
    approach: `Sort by start time. Iterate and merge if current interval overlaps with the last merged one.`,
    solution: `\`\`\`python
def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
\`\`\`

**Time:** O(n log n) | **Space:** O(n)`,
    videoUrl: "https://www.youtube.com/embed/IexN60k62jo",
    leetcodeUrl: "https://leetcode.com/problems/merge-intervals/",
  },
  {
    title: "Set Matrix Zeroes",
    difficulty: "Medium",
    topic: "Matrix",
    statement: `Given an \`m x n\` matrix, if an element is 0, set its entire row and column to 0. Do it in-place.`,
    examples: [
      { input: "matrix = [[1,1,1],[1,0,1],[1,1,1]]", output: "[[1,0,1],[0,0,0],[1,0,1]]" },
    ],
    constraints: ["m == matrix.length", "n == matrix[0].length", "1 <= m, n <= 200"],
    approach: `Use first row and column as markers. Handle first row/column separately to avoid overwriting markers.`,
    solution: `\`\`\`python
def setZeroes(matrix):
    m, n = len(matrix), len(matrix[0])
    first_row_zero = any(matrix[0][j] == 0 for j in range(n))
    first_col_zero = any(matrix[i][0] == 0 for i in range(m))
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][j] == 0:
                matrix[i][0] = matrix[0][j] = 0
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if first_row_zero:
        for j in range(n): matrix[0][j] = 0
    if first_col_zero:
        for i in range(m): matrix[i][0] = 0
\`\`\`

**Time:** O(m*n) | **Space:** O(1)`,
    videoUrl: "https://www.youtube.com/embed/M65xBewcqcI",
    leetcodeUrl: "https://leetcode.com/problems/set-matrix-zeroes/",
  },
  {
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "Stack",
    statement: `Given a string \`s\` containing only brackets \`()[]{}\`, determine if the input string is valid. Open brackets must be closed by the same type and in the correct order.`,
    examples: [
      { input: "s = \"()[]{}\"", output: "true" },
      { input: "s = \"(]\"", output: "false" },
    ],
    constraints: ["1 <= s.length <= 10^4", "s consists only of parentheses characters."],
    approach: `Use a stack. Push opening brackets. For every closing bracket, the top of the stack must be its matching opening bracket.`,
    solution: `\`\`\`python
def validParentheses(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs.values():
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return not stack
\`\`\`

**Time:** O(n) | **Space:** O(n)`,
    leetcodeUrl: "https://leetcode.com/problems/valid-parentheses/",
  },
  {
    title: "Binary Search",
    difficulty: "Easy",
    topic: "Binary Search",
    statement: `Given a sorted array of integers \`nums\` and an integer \`target\`, return the index of \`target\`. If it does not exist, return \`-1\`.`,
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    constraints: ["1 <= nums.length <= 10^4", "-10^4 <= nums[i], target <= 10^4", "nums is sorted in ascending order."],
    approach: `Maintain two pointers, low and high. Repeatedly inspect the middle index and discard the half that cannot contain the target.`,
    solution: `\`\`\`python
def binarySearch(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
\`\`\`

**Time:** O(log n) | **Space:** O(1)`,
    leetcodeUrl: "https://leetcode.com/problems/binary-search/",
  },
  {
    title: "Climbing Stairs",
    difficulty: "Easy",
    topic: "Dynamic Programming",
    statement: `You are climbing a staircase with \`n\` steps. Each time you can climb either 1 or 2 steps. Return the number of distinct ways to reach the top.`,
    examples: [
      { input: "n = 2", output: "2" },
      { input: "n = 3", output: "3" },
    ],
    constraints: ["1 <= n <= 45"],
    approach: `This is Fibonacci-style DP. Ways to reach step i equals ways to reach i-1 plus ways to reach i-2.`,
    solution: `\`\`\`python
def climbingStairs(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a
\`\`\`

**Time:** O(n) | **Space:** O(1)`,
    leetcodeUrl: "https://leetcode.com/problems/climbing-stairs/",
  },
  {
    title: "Group Anagrams",
    difficulty: "Medium",
    topic: "Hash Table",
    statement: `Given an array of strings \`strs\`, group the anagrams together. You may return the answer in any order.`,
    examples: [
      { input: "strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]", output: "[[\"eat\",\"tea\",\"ate\"],[\"tan\",\"nat\"],[\"bat\"]]" },
      { input: "strs = [\"\"]", output: "[[\"\"]]" },
    ],
    constraints: ["1 <= strs.length <= 10^4", "0 <= strs[i].length <= 100"],
    approach: `Use the sorted characters of each word as a hash key, and collect words with the same key.`,
    solution: `\`\`\`python
def groupAnagrams(strs):
    groups = {}
    for word in strs:
        key = ''.join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
\`\`\`

**Time:** O(n*k log k) | **Space:** O(n*k)`,
    leetcodeUrl: "https://leetcode.com/problems/group-anagrams/",
  },
  {
    title: "Coin Change",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    statement: `Given coins of different denominations and an amount, return the fewest number of coins needed to make up that amount. Return \`-1\` if impossible.`,
    examples: [
      { input: "coins = [1,2,5], amount = 11", output: "3" },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    constraints: ["1 <= coins.length <= 12", "0 <= amount <= 10^4"],
    approach: `Let dp[x] be the minimum coins needed for amount x. Try each coin for every amount and keep the minimum.`,
    solution: `\`\`\`python
def coinChange(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                dp[total] = min(dp[total], dp[total - coin] + 1)
    return dp[amount] if dp[amount] <= amount else -1
\`\`\`

**Time:** O(amount * coins) | **Space:** O(amount)`,
    leetcodeUrl: "https://leetcode.com/problems/coin-change/",
  },
  {
    title: "Number of Islands",
    difficulty: "Medium",
    topic: "Graph",
    statement: `Given a 2D grid of \`"1"\`s and \`"0"\`s, count the number of islands. An island is connected horizontally or vertically.`,
    examples: [
      { input: "grid = [[\"1\",\"1\",\"0\"],[\"1\",\"0\",\"0\"],[\"0\",\"0\",\"1\"]]", output: "2" },
    ],
    constraints: ["1 <= m, n <= 300"],
    approach: `Traverse the grid. When land is found, run DFS/BFS to mark the whole island visited and increment the count.`,
    solution: `\`\`\`python
def numberOfIslands(grid):
    rows, cols = len(grid), len(grid[0])
    def dfs(r, c):
        if r < 0 or c < 0 or r == rows or c == cols or grid[r][c] != "1":
            return
        grid[r][c] = "0"
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                dfs(r, c)
    return count
\`\`\`

**Time:** O(m*n) | **Space:** O(m*n) recursion stack`,
    leetcodeUrl: "https://leetcode.com/problems/number-of-islands/",
  },
];

export function genericProblem(
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  topic: string
): Omit<SeedProblem, "sheetSlug" | "order"> {
  return {
    title,
    difficulty,
    topic,
    statement: `Solve the following problem: **${title}**.\n\nThis is a classic ${topic} problem frequently asked in technical interviews. Read the problem carefully, identify the pattern, and implement an efficient solution.`,
    examples: [
      { input: "Sample input for " + title, output: "Expected output" },
    ],
    constraints: ["Problem-specific constraints apply", "Optimize for time and space complexity"],
    approach: `Analyze the problem constraints and choose the appropriate data structure or algorithm from ${topic}. Break the problem into smaller subproblems if needed.`,
    solution: `\`\`\`python
# Solution template for ${title}
def solve():
    # Implement your solution here
    pass
\`\`\`

Refer to the video explanation for a step-by-step walkthrough.`,
    videoUrl: "https://www.youtube.com/embed/8ext9G7xspg",
  };
}

export const detailedByTitle = new Map(
  detailedProblems.map((p) => [p.title.toLowerCase(), p])
);
