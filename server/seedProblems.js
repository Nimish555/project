require("dotenv").config();

const mongoose = require("mongoose");
const Problem = require("./models/Problem");

const problems = [
  {
    title: "Two Sum",
    difficulty: "Easy",
    prompt: "Given an array of integers and a target, return the indices of two numbers whose sum equals the target.",
    input: "nums = [2,7,11,15], target = 9",
    output: "[0,1]",
    constraints: "2 <= nums.length <= 10000",
    tags: ["Array", "HashMap"],
    testCases: [
      { input: "2 7 11 15\n9", expectedOutput: "0 1", isHidden: false },
      { input: "3 2 4\n6", expectedOutput: "1 2", isHidden: true }
    ]
  },
  {
    title: "Reverse String",
    difficulty: "Easy",
    prompt: "Reverse the given string.",
    input: "hello",
    output: "olleh",
    constraints: "1 <= string length <= 10000",
    tags: ["String"],
    testCases: [
      { input: "hello", expectedOutput: "olleh" }
    ]
  },
  {
    title: "Palindrome Number",
    difficulty: "Easy",
    prompt: "Check whether the given integer is a palindrome.",
    input: "121",
    output: "true",
    tags: ["Math"],
    testCases: [
      { input: "121", expectedOutput: "true" },
      { input: "123", expectedOutput: "false" }
    ]
  },
  {
    title: "Maximum Element",
    difficulty: "Easy",
    prompt: "Find the largest element in an integer array.",
    input: "5\n3 9 2 7 1",
    output: "9",
    tags: ["Array"],
    testCases: [
      { input: "5\n3 9 2 7 1", expectedOutput: "9" }
    ]
  },
  {
    title: "Second Largest Element",
    difficulty: "Easy",
    prompt: "Find the second largest distinct element in an array.",
    input: "5\n10 5 8 20 15",
    output: "15",
    tags: ["Array"],
    testCases: [
      { input: "5\n10 5 8 20 15", expectedOutput: "15" }
    ]
  },
  {
    title: "Move Zeroes",
    difficulty: "Easy",
    prompt: "Move all zeroes to the end while maintaining the order of non-zero elements.",
    input: "5\n0 1 0 3 12",
    output: "1 3 12 0 0",
    tags: ["Array", "Two Pointers"],
    testCases: [
      { input: "5\n0 1 0 3 12", expectedOutput: "1 3 12 0 0" }
    ]
  },
  {
    title: "Valid Anagram",
    difficulty: "Easy",
    prompt: "Determine whether two strings are anagrams.",
    input: "listen\nsilent",
    output: "true",
    tags: ["String", "HashMap"],
    testCases: [
      { input: "listen\nsilent", expectedOutput: "true" }
    ]
  },
  {
    title: "Binary Search",
    difficulty: "Easy",
    prompt: "Find the target element in a sorted array using binary search. Return its index or -1.",
    input: "5\n1 3 5 7 9\n7",
    output: "3",
    tags: ["Array", "Binary Search"],
    testCases: [
      { input: "5\n1 3 5 7 9\n7", expectedOutput: "3" }
    ]
  },
  {
    title: "Missing Number",
    difficulty: "Easy",
    prompt: "An array contains n distinct numbers from 0 to n. Find the missing number.",
    input: "3\n3 0 1",
    output: "2",
    tags: ["Array", "Math"],
    testCases: [
      { input: "3\n3 0 1", expectedOutput: "2" }
    ]
  },
  {
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    prompt: "Find the maximum profit possible by buying and selling a stock once.",
    input: "6\n7 1 5 3 6 4",
    output: "5",
    tags: ["Array", "Greedy"],
    testCases: [
      { input: "6\n7 1 5 3 6 4", expectedOutput: "5" }
    ]
  },
  {
    title: "Maximum Subarray",
    difficulty: "Medium",
    prompt: "Find the contiguous subarray with the largest sum.",
    input: "9\n-2 1 -3 4 -1 2 1 -5 4",
    output: "6",
    tags: ["Array", "Kadane Algorithm"],
    testCases: [
      { input: "9\n-2 1 -3 4 -1 2 1 -5 4", expectedOutput: "6" }
    ]
  },
  {
    title: "Product of Array Except Self",
    difficulty: "Medium",
    prompt: "Return an array where each element is the product of all other elements.",
    input: "4\n1 2 3 4",
    output: "24 12 8 6",
    tags: ["Array", "Prefix Sum"],
    testCases: [
      { input: "4\n1 2 3 4", expectedOutput: "24 12 8 6" }
    ]
  },
  {
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    prompt: "Find the length of the longest substring without repeating characters.",
    input: "abcabcbb",
    output: "3",
    tags: ["String", "Sliding Window"],
    testCases: [
      { input: "abcabcbb", expectedOutput: "3" }
    ]
  },
  {
    title: "Group Anagrams",
    difficulty: "Medium",
    prompt: "Group strings that are anagrams of each other.",
    input: "eat tea tan ate nat bat",
    output: "bat | nat tan | ate eat tea",
    tags: ["String", "HashMap"],
    testCases: [
      { input: "eat tea tan ate nat bat", expectedOutput: "bat | nat tan | ate eat tea" }
    ]
  },
  {
    title: "Rotate Array",
    difficulty: "Medium",
    prompt: "Rotate an array to the right by k positions.",
    input: "5\n1 2 3 4 5\n2",
    output: "4 5 1 2 3",
    tags: ["Array", "Two Pointers"],
    testCases: [
      { input: "5\n1 2 3 4 5\n2", expectedOutput: "4 5 1 2 3" }
    ]
  },
  {
    title: "Merge Two Sorted Arrays",
    difficulty: "Medium",
    prompt: "Merge two sorted arrays into one sorted array.",
    input: "3\n1 3 5\n3\n2 4 6",
    output: "1 2 3 4 5 6",
    tags: ["Array", "Two Pointers"],
    testCases: [
      { input: "3\n1 3 5\n3\n2 4 6", expectedOutput: "1 2 3 4 5 6" }
    ]
  },
  {
    title: "Majority Element",
    difficulty: "Medium",
    prompt: "Find the element that appears more than n/2 times.",
    input: "7\n2 2 1 1 1 2 2",
    output: "2",
    tags: ["Array", "Boyer Moore"],
    testCases: [
      { input: "7\n2 2 1 1 1 2 2", expectedOutput: "2" }
    ]
  },
  {
    title: "Merge Intervals",
    difficulty: "Medium",
    prompt: "Merge all overlapping intervals.",
    input: "4\n1 3\n2 6\n8 10\n15 18",
    output: "1 6\n8 10\n15 18",
    tags: ["Array", "Sorting"],
    testCases: [
      { input: "4\n1 3\n2 6\n8 10\n15 18", expectedOutput: "1 6\n8 10\n15 18" }
    ]
  },
  {
    title: "Trapping Rain Water",
    difficulty: "Hard",
    prompt: "Calculate how much rainwater can be trapped between the bars.",
    input: "6\n4 2 0 3 2 5",
    output: "9",
    tags: ["Array", "Two Pointers"],
    testCases: [
      { input: "6\n4 2 0 3 2 5", expectedOutput: "9" }
    ]
  },
  {
    title: "Longest Increasing Subsequence",
    difficulty: "Hard",
    prompt: "Find the length of the longest strictly increasing subsequence.",
    input: "8\n10 9 2 5 3 7 101 18",
    output: "4",
    tags: ["Dynamic Programming", "Binary Search"],
    testCases: [
      { input: "8\n10 9 2 5 3 7 101 18", expectedOutput: "4" }
    ]
  }
];

async function seedProblems() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");

    let inserted = 0;
    let updated = 0;

    for (const problem of problems) {
      const result = await Problem.updateOne(
        { title: problem.title },
        { $set: problem },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) inserted++;
      else updated++;
    }

    console.log(`Seeding complete: ${inserted} inserted, ${updated} updated.`);
    console.log(`Total questions: ${problems.length}`);

  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProblems();